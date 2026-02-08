"""
Job state machine — enforces valid transitions.

MVP transitions:
  draft → priced (system calculates price)
  priced → booked (customer books + pays)
  priced → cancelled (customer cancels)
  booked → cancelled (customer cancels, refund issued)
  booked → completed (admin marks complete)
  completed → confirmed (admin confirms)
  draft → cancelled (customer cancels)
"""


class InvalidTransitionError(Exception):
    def __init__(self, current: str, target: str):
        self.current = current
        self.target = target
        super().__init__(f"Cannot transition from '{current}' to '{target}'")


# Map of current_status → set of allowed next statuses
TRANSITIONS: dict[str, set[str]] = {
    "draft": {"priced", "cancelled"},
    "priced": {"booked", "cancelled"},
    "booked": {"completed", "cancelled"},
    "completed": {"confirmed"},
    "confirmed": set(),
    "cancelled": set(),
}


def validate_transition(current: str, target: str) -> None:
    """Raise InvalidTransitionError if the transition is not allowed."""
    allowed = TRANSITIONS.get(current, set())
    if target not in allowed:
        raise InvalidTransitionError(current, target)
