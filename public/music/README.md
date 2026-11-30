# Songs I Coded To

Drop MP3 / audio files in this folder, then list them in `tracks.json`.

```json
{
  "tracks": [
    {
      "file": "your-track.mp3",
      "title": "Late Grid",
      "artist": "Studio Loop",
      "note": "Deep work · layout systems"
    }
  ]
}
```

- `file` — filename in this folder (served as `/music/your-track.mp3`)
- `title` / `artist` / `note` — shown in the Music app

Remove the `example.mp3` entry once you add real tracks. The app skips missing files.
