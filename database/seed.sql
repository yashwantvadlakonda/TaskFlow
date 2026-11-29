-- Run after registering a user. Replace the UUID with that user's id.
INSERT INTO tasks (user_id, title, description, priority, status, due_date)
VALUES
  ('00000000-0000-0000-0000-000000000000', 'Replace this seed user id', 'Run this statement with a real registered user UUID.', 'Low', 'Pending', CURRENT_DATE + 7)
ON CONFLICT DO NOTHING;
