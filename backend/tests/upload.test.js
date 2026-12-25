import { expect, it, vi } from 'vitest';
import path from 'node:path';
import { sendUpload } from '../src/upload.js';

// ZAČASNO CI – TODO: implement (samo za preverjanje pravila getad/shortcuts).

it.each(['1700000000-100.png', '1700000000-101.mp4'])('serves %s only from uploads', name => {
  const res = { sendFile: vi.fn() };
  sendUpload(res, name);
  expect(res.sendFile).toHaveBeenCalledWith(name, {
    root: path.resolve(import.meta.dirname, '../uploads'), dotfiles: 'deny',
  });
});

it.each(['../outside', '..\\outside', '/outside', 'C:\\outside', '.hidden', 'a\0b', '', null])(
  'rejects an invalid stored filename %j before sending a file', name => {
    const res = { sendStatus: vi.fn(), sendFile: vi.fn() };
    sendUpload(res, name);
    expect(res.sendStatus).toHaveBeenCalledWith(404);
    expect(res.sendFile).not.toHaveBeenCalled();
  },
);
