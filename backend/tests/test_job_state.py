"""Tests for the job state machine."""

import pytest

from app.services.job_state import InvalidTransitionError, validate_transition


class TestValidTransitions:
    def test_draft_to_priced(self):
        validate_transition("draft", "priced")

    def test_draft_to_cancelled(self):
        validate_transition("draft", "cancelled")

    def test_priced_to_booked(self):
        validate_transition("priced", "booked")

    def test_priced_to_cancelled(self):
        validate_transition("priced", "cancelled")

    def test_booked_to_completed(self):
        validate_transition("booked", "completed")

    def test_booked_to_cancelled(self):
        validate_transition("booked", "cancelled")

    def test_completed_to_confirmed(self):
        validate_transition("completed", "confirmed")


class TestInvalidTransitions:
    def test_draft_to_booked(self):
        with pytest.raises(InvalidTransitionError):
            validate_transition("draft", "booked")

    def test_draft_to_completed(self):
        with pytest.raises(InvalidTransitionError):
            validate_transition("draft", "completed")

    def test_priced_to_completed(self):
        with pytest.raises(InvalidTransitionError):
            validate_transition("priced", "completed")

    def test_booked_to_priced(self):
        with pytest.raises(InvalidTransitionError):
            validate_transition("booked", "priced")

    def test_cancelled_to_anything(self):
        with pytest.raises(InvalidTransitionError):
            validate_transition("cancelled", "draft")

    def test_confirmed_to_anything(self):
        with pytest.raises(InvalidTransitionError):
            validate_transition("confirmed", "booked")
