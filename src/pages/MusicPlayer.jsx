
import { useEffect, useRef, useState } from "react";
import "./MusicPlayer.css";

const tracks = [
  { name: "Lo-fi 1", src: "/music/lofi-1.mp3" },
  { name: "Lo-fi 2", src: "/music/lofi-2.mp3" },
  { name: "Lo-fi 3", src: "/music/lofi-3.mp3" },
  { name: "Lo-fi 4", src: "/music/lofi-4.mp3" },
  { name: "Lo-fi 5", src: "/music/lofi-5.mp3" },
];

function MusicPlayer() {
  const audioRef = useRef(null);
  const ambienceRef = useRef(null);

  const [selectedTrack, setSelectedTrack] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [ambienceOn, setAmbienceOn] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }

    if (ambienceRef.current) {
      ambienceRef.current.volume = volume * 0.5;
    }
  }, [volume]);

  const playMusic = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    try {
      await audio.play();
      setIsPlaying(true);
      setMessage("");

      if (ambienceOn && ambienceRef.current) {
        ambienceRef.current.play().catch(() => {});
      }
    } catch (error) {
      console.error("Unable to play music:", error);
      setMessage("เล่นเพลงไม่ได้ ลองตรวจสอบไฟล์เพลงใน public/music");
    }
  };

  const pauseMusic = () => {
    audioRef.current?.pause();
    ambienceRef.current?.pause();
    setIsPlaying(false);
  };

  const chooseTrack = async (index) => {
    const audio = audioRef.current;
    if (!audio) return;

    const wasPlaying = isPlaying;

    audio.pause();
    setSelectedTrack(index);
    audio.src = tracks[index].src;
    audio.load();

    if (wasPlaying) {
      try {
        await audio.play();
        setIsPlaying(true);
        setMessage("");
      } catch (error) {
        setIsPlaying(false);
        setMessage("เปิดเพลงนี้ไม่ได้ ตรวจสอบไฟล์เพลงอีกครั้ง");
      }
    }
  };

  const toggleAmbience = async () => {
    const nextValue = !ambienceOn;
    setAmbienceOn(nextValue);

    const ambience = ambienceRef.current;
    if (!ambience) return;

    if (nextValue && isPlaying) {
      try {
        await ambience.play();
      } catch (error) {
        setMessage("เพิ่มไฟล์ ambience.mp3 ใน public/music ก่อนนะ");
      }
    } else {
      ambience.pause();
      ambience.currentTime = 0;
    }
  };

  return (
    <section className="music-player">
      <audio
        ref={audioRef}
        src={tracks[selectedTrack].src}
        onEnded={() => setIsPlaying(false)}
        onError={() => {
          setIsPlaying(false);
          setMessage("ยังไม่พบไฟล์เพลง กรุณาใส่ไฟล์ MP3 ใน public/music");
        }}
        preload="none"
      />

      <audio
        ref={ambienceRef}
        src="/music/ambience.mp3"
        loop
        preload="none"
      />

      <div className="music-heading">
        <div>
          <p className="music-eyebrow">STUDY MUSIC</p>
          <h2>Little Study Tunes 🎧</h2>
          <p className="music-subtitle">
            เพลงเบา ๆ สำหรับเวลาอ่านหนังสือ
          </p>
        </div>

        <button
          className={`music-play-button ${isPlaying ? "playing" : ""}`}
          onClick={isPlaying ? pauseMusic : playMusic}
          aria-label={isPlaying ? "Pause music" : "Play music"}
        >
          {isPlaying ? "Ⅱ" : "▶"}
        </button>
      </div>

      <div className="music-track-list">
        <p className="music-section-label">LO-FI PLAYLIST</p>

        {tracks.map((track, index) => (
          <button
            key={track.name}
            className={`music-track ${
              selectedTrack === index ? "selected" : ""
            }`}
            onClick={() => chooseTrack(index)}
          >
            <span className="music-track-number">
              {selectedTrack === index && isPlaying
                ? "♫"
                : index + 1}
            </span>

            <span>{track.name}</span>

            {selectedTrack === index && (
              <span className="music-now-playing">
                {isPlaying ? "กำลังเล่น" : "เลือกอยู่"}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="music-volume">
        <label htmlFor="music-volume">🔉 ระดับเสียง</label>
        <input
          id="music-volume"
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={volume}
          onChange={(event) =>
            setVolume(Number(event.target.value))
          }
        />
      </div>

      <button
        className={`music-ambience ${
          ambienceOn ? "enabled" : ""
        }`}
        onClick={toggleAmbience}
        aria-pressed={ambienceOn}
      >
        <span>🌧️ เสียงบรรยากาศ</span>
        <span className="music-switch">
          {ambienceOn ? "เปิด" : "ปิด"}
        </span>
      </button>

      {message && (
        <p className="music-message" role="status">
          {message}
        </p>
      )}
    </section>
  );
}

export default MusicPlayer;