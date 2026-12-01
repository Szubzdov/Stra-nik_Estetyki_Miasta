import base64
import sys
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

import numpy as np
from fastapi import HTTPException

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

import main as service


def make_openai_response(content: str):
    return SimpleNamespace(
        choices=[SimpleNamespace(message=SimpleNamespace(content=content))]
    )


class FakeCapture:
    def __init__(self, frames, fps=25, opened=True):
        self.frames = list(frames)
        self.fps = fps
        self.opened = opened
        self.index = 0
        self.released = False

    def isOpened(self):
        return self.opened

    def get(self, prop):
        if prop == service.cv2.CAP_PROP_FPS:
            return self.fps
        return 0

    def read(self):
        if not self.opened:
            return False, None
        if self.index >= len(self.frames):
            self.opened = False
            return False, None
        frame = self.frames[self.index]
        self.index += 1
        return True, frame

    def release(self):
        self.released = True


class MainServiceTests(unittest.TestCase):
    def test_clean_model_response_removes_json_fence(self):
        raw = '```json\n{"a": 1}\n```'
        self.assertEqual(service.clean_model_response(raw), '{"a": 1}')

    def test_clean_model_response_removes_plain_fence(self):
        raw = '```\n{"a": 1}\n```'
        self.assertEqual(service.clean_model_response(raw), '{"a": 1}')

    def test_clean_model_response_strips_whitespace(self):
        raw = '  \n{"a": 1}\n  '
        self.assertEqual(service.clean_model_response(raw), '{"a": 1}')

    def test_is_actionable_detection_accepts_incident_above_threshold(self):
        data = {"typ_incydentu": "bójki", "confidence_score": 0.8}
        self.assertTrue(service.is_actionable_detection(data))

    def test_is_actionable_detection_rejects_brak_zagrozenia(self):
        data = {"typ_incydentu": "BRAK ZAGROŻENIA", "confidence_score": 0.9}
        self.assertFalse(service.is_actionable_detection(data))

    def test_is_actionable_detection_rejects_threshold_value(self):
        data = {"typ_incydentu": "bójki", "confidence_score": 0.4}
        self.assertFalse(service.is_actionable_detection(data))

    def test_is_actionable_detection_rejects_missing_confidence(self):
        data = {"typ_incydentu": "bójki"}
        self.assertFalse(service.is_actionable_detection(data))

    def test_create_no_threat_result_marks_detection_false(self):
        result = service.create_no_threat_result(3)
        self.assertFalse(result["detected"])
        self.assertEqual(result["typ_incydentu"], "BRAK ZAGROŻENIA")

    def test_create_no_threat_result_preserves_frames_analyzed(self):
        result = service.create_no_threat_result(7)
        self.assertEqual(result["frames_analyzed"], 7)

    def test_enrich_detection_adds_metadata_without_mutating_original(self):
        source = {
            "typ_incydentu": "bójki",
            "confidence_score": 0.91,
        }
        result = service.enrich_detection(source, 2, 25)
        self.assertEqual(result["frames_analyzed"], 2)
        self.assertEqual(result["frame_number"], 25)
        self.assertTrue(result["detected"])
        self.assertNotIn("detected", source)

    def test_health_returns_ok(self):
        self.assertEqual(service.health(), {"status": "ok"})

    def test_frame_to_base64_returns_non_empty_string(self):
        frame = np.zeros((12, 12, 3), dtype=np.uint8)
        encoded = service.frame_to_base64(frame)
        self.assertIsInstance(encoded, str)
        self.assertGreater(len(encoded), 0)
        base64.b64decode(encoded)

    @patch.object(service.client.chat.completions, "create")
    def test_analyze_frame_returns_data_for_actionable_incident(self, mock_create):
        content = """
```json
{"confidence_score": 0.87, "wykryte_elementy": ["2 osoby"], "typ_incydentu": "bójki", "priorytet": "wysoki", "opis": "Bójka", "rekomendowane_dzialania": "Powiadomić policję", "sluzby": ["policja"]}
```
"""
        mock_create.return_value = make_openai_response(content)

        result = service.analyze_frame("abc")

        self.assertIsNotNone(result)
        self.assertEqual(result["typ_incydentu"], "bójki")
        self.assertEqual(result["sluzby"], ["policja"])

    @patch.object(service.client.chat.completions, "create")
    def test_analyze_frame_returns_none_for_brak_zagrozenia(self, mock_create):
        content = '{"confidence_score": 0.99, "wykryte_elementy": [], "typ_incydentu": "BRAK ZAGROŻENIA", "priorytet": "niski", "opis": "Brak", "rekomendowane_dzialania": "Brak", "sluzby": []}'
        mock_create.return_value = make_openai_response(content)

        self.assertIsNone(service.analyze_frame("abc"))

    @patch.object(service.client.chat.completions, "create")
    def test_analyze_frame_returns_none_for_low_confidence(self, mock_create):
        content = '{"confidence_score": 0.2, "wykryte_elementy": ["1 osoba"], "typ_incydentu": "bójki", "priorytet": "niski", "opis": "Niepewne", "rekomendowane_dzialania": "Weryfikacja", "sluzby": []}'
        mock_create.return_value = make_openai_response(content)

        self.assertIsNone(service.analyze_frame("abc"))

    @patch("main.os.path.isfile", return_value=False)
    def test_analyze_video_raises_404_for_missing_file(self, _mock_isfile):
        with self.assertRaises(HTTPException) as ctx:
            service.analyze_video(service.AnalyzeRequest(filePath="C:/missing.mp4"))

        self.assertEqual(ctx.exception.status_code, 404)

    @patch("main.os.path.isfile", return_value=True)
    @patch("main.cv2.VideoCapture")
    def test_analyze_video_raises_422_for_unopenable_video(self, mock_capture, _mock_isfile):
        fake_capture = FakeCapture([], opened=False)
        mock_capture.return_value = fake_capture

        with self.assertRaises(HTTPException) as ctx:
            service.analyze_video(service.AnalyzeRequest(filePath="C:/video.mp4"))

        self.assertEqual(ctx.exception.status_code, 422)

    @patch("main.os.path.isfile", return_value=True)
    @patch("main.analyze_frame", side_effect=[None, None, None])
    @patch("main.frame_to_base64", side_effect=["f1", "f2", "f3"])
    @patch("main.cv2.VideoCapture")
    def test_analyze_video_returns_no_threat_when_no_detection(
        self,
        mock_capture,
        _mock_frame_to_base64,
        _mock_analyze_frame,
        _mock_isfile,
    ):
        fake_capture = FakeCapture([object(), object(), object()], fps=1)
        mock_capture.return_value = fake_capture

        result = service.analyze_video(service.AnalyzeRequest(filePath="C:/video.mp4"))

        self.assertFalse(result["detected"])
        self.assertEqual(result["frames_analyzed"], 3)
        self.assertTrue(fake_capture.released)

    @patch("main.os.path.isfile", return_value=True)
    @patch(
        "main.analyze_frame",
        side_effect=[
            None,
            {
                "typ_incydentu": "bójki",
                "priorytet": "wysoki",
                "confidence_score": 0.91,
                "opis": "Bójka",
                "wykryte_elementy": ["2 osoby"],
                "rekomendowane_dzialania": "Powiadomić policję",
                "sluzby": ["policja"],
            },
        ],
    )
    @patch("main.frame_to_base64", side_effect=["f1", "f2"])
    @patch("main.cv2.VideoCapture")
    def test_analyze_video_stops_on_first_detection(
        self,
        mock_capture,
        _mock_frame_to_base64,
        mock_analyze_frame,
        _mock_isfile,
    ):
        fake_capture = FakeCapture([object(), object(), object()], fps=1)
        mock_capture.return_value = fake_capture

        result = service.analyze_video(service.AnalyzeRequest(filePath="C:/video.mp4"))

        self.assertTrue(result["detected"])
        self.assertEqual(result["frames_analyzed"], 2)
        self.assertEqual(result["frame_number"], 1)
        self.assertEqual(mock_analyze_frame.call_count, 2)
        self.assertTrue(fake_capture.released)

    @patch("main.os.path.isfile", return_value=True)
    @patch("main.analyze_frame", side_effect=[None, None, None])
    @patch("main.frame_to_base64", side_effect=["f1", "f2", "f3"])
    @patch("main.cv2.VideoCapture")
    def test_analyze_video_samples_frames_once_per_second(
        self,
        mock_capture,
        _mock_frame_to_base64,
        mock_analyze_frame,
        _mock_isfile,
    ):
        fake_capture = FakeCapture([object(), object(), object(), object(), object()], fps=2)
        mock_capture.return_value = fake_capture

        result = service.analyze_video(service.AnalyzeRequest(filePath="C:/video.mp4"))

        self.assertEqual(result["frames_analyzed"], 3)
        self.assertEqual(mock_analyze_frame.call_count, 3)


if __name__ == "__main__":
    unittest.main()
