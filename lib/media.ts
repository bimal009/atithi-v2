import "server-only";

import { toFile } from "@imagekit/nodejs";
import ffmpegPath from "ffmpeg-static";
import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

import { imagekit } from "./imagekit";

export const MAX_MEDIA_MB = 20;
const run = promisify(execFile);

// Links from Meta stop working after a while, so the file is copied to our own storage.
export const saveMedia = async (
  url: string,
  propertyId: string,
  headers?: HeadersInit,
) => {
  const res = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`Media ${res.status}`);
  if (Number(res.headers.get("content-length")) > MAX_MEDIA_MB * 1024 * 1024)
    throw new Error("Media is too large");

  const extension =
    res.headers.get("content-type")?.split(";")[0].split("/")[1] ?? "bin";
  const fileName = `${crypto.randomUUID()}.${extension}`;
  const saved = await imagekit.files.upload({
    file: await toFile(res, fileName),
    fileName,
    folder: `/atithi/chat/${propertyId}`,
  });
  return saved.url!;
};

// The model reads only MP3 and WAV, but phones record OGG and MP4.
export const toMp3 = async (audio: ArrayBuffer) => {
  const folder = await mkdtemp(join(tmpdir(), "voice-"));
  try {
    await writeFile(join(folder, "in"), Buffer.from(audio));
    // Five minutes is enough for a voice message.
    await run(
      ffmpegPath!,
      [
        "-i",
        join(folder, "in"),
        "-t",
        "300",
        "-ac",
        "1",
        "-ar",
        "16000",
        "-b:a",
        "48k",
        join(folder, "out.mp3"),
      ],
      {
        timeout: 20_000,
      },
    );
    return await readFile(join(folder, "out.mp3"));
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
};
