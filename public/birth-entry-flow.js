// A valid, explicitly selected birthplace commits the primary chart intake.
// This helper never submits an incomplete, invalid, or secondary profile.
export function canAutoOpenChart({ route, secondary, busy, openFace, fieldsValid, manualZone, selectedPlace, zoneValue }) {
  if (route !== '#birth-details' || secondary || busy || openFace === null || !fieldsValid) return false;
  if (!manualZone) return Boolean(selectedPlace?.timeZone);
  if (!zoneValue) return false;
  try {
    new Intl.DateTimeFormat('en', { timeZone: zoneValue }).format();
    return true;
  } catch {
    return false;
  }
}
