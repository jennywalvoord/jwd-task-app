-- Seed request types
INSERT INTO request_types (name, slug, description) VALUES
  ('Design Request', 'design-request', 'New design or creative work'),
  ('Flyer/Program Edit', 'flyer-program-edit', 'Edits to existing flyers or programs'),
  ('Website Update', 'website-update', 'Content or design updates to website'),
  ('Social Media Graphic', 'social-media-graphic', 'Graphics for social channels'),
  ('Ad Update', 'ad-update', 'Updates to advertising creative'),
  ('Email Marketing Request', 'email-marketing', 'Email campaigns or templates'),
  ('General Request', 'general', 'Other requests')
ON CONFLICT (slug) DO NOTHING;
