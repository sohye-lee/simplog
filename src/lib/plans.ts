// Public offer shown on the web landing page. Edit here to change copy.
// Model: the app is free forever; only AI statement uploads are paid,
// per upload or in a pack. No subscription.
export const FREE_UNTIL = 'February 28, 2027';     // uploads free until then
export const PRICE_PER_UPLOAD = '$2.99';
export const PACK_SIZE = 5;
export const PRICE_PACK = '$9.99';

// Early sign-up perk. Eligibility can be read later from the Supabase
// auth user's created_at (< EARLY_BIRD_CUTOFF_ISO).
export const EARLY_BIRD = '5 free statement uploads';
export const EARLY_BIRD_CUTOFF = 'March 1, 2027';
export const EARLY_BIRD_CUTOFF_ISO = '2027-03-01';

// Ko-fi / Buy Me a Coffee page. Empty = button shows "opening soon".
export const DONATE_URL = 'https://ko-fi.com/simplylogapp';
