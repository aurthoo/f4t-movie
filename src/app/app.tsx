import { Film, Search, Users, Play, Sparkles } from "lucide-react";
import { useFree4TalkStore } from "../integrations/free4talk/store";

const sampleMovies = [
  { title: "The General", year: "1926", genre: "Comedy · Action", image: "https://image.tmdb.org/t/p/w500/1U3Gxv5h4h8x8vJj8y2yYw2v8qJ.jpg", tag: "CLASSIC PICK" },
  { title: "A Trip to the Moon", year: "1902", genre: "Adventure · Sci-Fi", image: "https://image.tmdb.org/t/p/w500/9o0v5LLFk51nyTBbT7W4h8xYw7J.jpg", tag: "TIMELESS" },
  { title: "His Girl Friday", year: "1940", genre: "Comedy · Romance", image: "https://image.tmdb.org/t/p/w500/9vA7lJ8Qx5n2V5j8K1z7s9x3w4.jpg", tag: "EDITOR'S PICK" },
  { title: "The Kid", year: "1921", genre: "Comedy · Drama", image: "https://image.tmdb.org/t/p/w500/4Y3jJv5v5h2z8x8c8m2x3w6y7z.jpg", tag: "CLASSIC PICK" }
];

export function App() {
  const { connected, participant, displayMode } = useFree4TalkStore();

  return (
    <main className={`app-shell ${displayMode === "MINIMIZED" ? "is-minimized" : ""}`}>
      <header className="topbar">
        <a className="brand" href="#" aria-label="Free4Talk Movie home">
          <span className="brand-mark"><Film size={21} /></span>
          <span>movie<span className="brand-dot">.</span></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a className="active" href="#home">Discover</a>
          <a href="#classics">Classics</a>
          <a href="#watch-together">Watch Together</a>
        </nav>
        <div className="topbar-actions">
          <button className="icon-button" aria-label="Search"><Search size={19} /></button>
          <div className={`connection-pill ${connected ? "online" : ""}`}>
            <span className="status-dot" />
            {connected ? "Room connected" : "Preview mode"}
          </div>
        </div>
      </header>

      <section className="hero" id="home">
        <div className="hero-content">
          <div className="eyebrow"><Sparkles size={14} /> YOUR NEXT MOVIE NIGHT</div>
          <h1>Great movies.<br /><span>Better together.</span></h1>
          <p>Discover timeless stories and start a synchronized movie night with everyone in your Free4Talk room.</p>
          <div className="hero-actions">
            <button className="primary-button" onClick={() => document.getElementById("classics")?.scrollIntoView({ behavior: "smooth" })}>
              <Play size={17} fill="currentColor" /> Explore movies
            </button>
            <button className="secondary-button" onClick={() => window.dispatchEvent(new CustomEvent("movie:create-room"))}>
              <Users size={17} /> Start a watch party
            </button>
          </div>
          <div className="hero-meta"><span className="meta-line" /> CURATED FOR SHARED MOMENTS</div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-glow" />
          <div className="film-reel reel-one" />
          <div className="film-reel reel-two" />
          <div className="hero-art-caption">TONIGHT<br /><strong>IS MOVIE NIGHT</strong></div>
        </div>
        <div className="hero-bottom-fade" />
      </section>

      <section className="content-section" id="classics">
        <div className="section-heading">
          <div><span className="section-kicker">HANDPICKED FOR YOU</span><h2>Timeless classics</h2></div>
          <a href="#classics" className="see-all">Explore collection <span>→</span></a>
        </div>
        <div className="movie-grid">
          {sampleMovies.map((movie, index) => (
            <article className="movie-card" key={movie.title}>
              <div className={`movie-poster poster-${index + 1}`}>
                <div className="poster-overlay"><span>{movie.tag}</span><button aria-label={`View ${movie.title}`}><Play size={18} fill="currentColor" /></button></div>
              </div>
              <div className="movie-info"><h3>{movie.title}</h3><p>{movie.year} <span>·</span> {movie.genre}</p></div>
            </article>
          ))}
        </div>
      </section>

      <section className="watch-banner" id="watch-together">
        <div className="watch-icon"><Users size={25} /></div>
        <div><span className="section-kicker">THE BEST SEAT IS A SHARED ONE</span><h2>Make it a movie night.</h2><p>Start a room, invite your Free4Talk friends, and watch in sync.</p></div>
        <button className="primary-button" onClick={() => window.dispatchEvent(new CustomEvent("movie:create-room"))}>Create watch party <span>→</span></button>
      </section>

      <footer className="footer">
        <span className="brand small"><span className="brand-mark"><Film size={16} /></span> movie<span className="brand-dot">.</span></span>
        <span>Made for watching together on Free4Talk.</span>
        <span>{participant ? `Connected as ${participant.role}` : "Community movie nights"}</span>
      </footer>
    </main>
  );
}
