import { useDeferredValue, useMemo, useState } from "react";
import { Film, Search, Users, Play, Sparkles, X } from "lucide-react";
import { useFree4TalkStore } from "../integrations/free4talk/store";
import { MovieCatalogError, type Movie } from "../integrations/metadata";
import { useMovieGenres, useMovieSearch, useTrendingMovies } from "../features/discovery/hooks";
import { MovieGrid } from "../features/discovery/movie-grid";
import { MovieDetailsDialog } from "../features/discovery/movie-details-dialog";
import { GuestWatchView } from "../features/watch-room/guest-watch-view";

export function App() {
  const { connected, participant, displayMode } = useFree4TalkStore();
  const [search, setSearch] = useState("");
  const [selectedGenre, setSelectedGenre] = useState<number | null>(null);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const deferredSearch = useDeferredValue(search);
  const isSearching = deferredSearch.trim().length >= 2;
  const hasShortSearch = search.trim().length > 0 && search.trim().length < 2;

  const trendingQuery = useTrendingMovies();
  const searchQuery = useMovieSearch(deferredSearch);
  const genreQuery = useMovieGenres();
  const activeQuery = isSearching ? searchQuery : trendingQuery;

  const visibleMovies = useMemo(() => {
    const movies = activeQuery.data?.pages.flatMap((page) => page.results) ?? [];
    return selectedGenre === null ? movies : movies.filter((movie) => movie.genreIds.includes(selectedGenre));
  }, [activeQuery.data?.pages, selectedGenre]);

  const errorMessage = activeQuery.error instanceof MovieCatalogError
    ? activeQuery.error.message
    : activeQuery.error instanceof Error
      ? activeQuery.error.message
      : undefined;

  if (connected && participant?.role !== "OWNER") return <GuestWatchView />;

  const clearSearch = () => {
    setSearch("");
    setSelectedGenre(null);
  };

  return (
    <main className={`app-shell ${displayMode === "MINIMIZED" ? "is-minimized" : ""}`}>
      <header className="topbar">
        <a className="brand" href="#home" aria-label="Free4Talk Movie home">
          <span className="brand-mark"><Film size={21} /></span>
          <span>movie<span className="brand-dot">.</span></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a className="active" href="#home">Discover</a>
          <a href="#catalog">Movies</a>
          {connected && <a href="#watch-together">Watch Together</a>}
        </nav>
        <div className="topbar-actions">
          <div className="connection-pill">
            <span className={`status-dot ${connected ? "is-online" : ""}`} />
            {connected ? "Room connected" : "Standalone site"}
          </div>
        </div>
      </header>

      <section className="hero" id="home">
        <div className="hero-content">
          <div className="eyebrow"><Sparkles size={14} /> YOUR NEXT MOVIE NIGHT</div>
          <h1>Great movies.<br /><span>Better together.</span></h1>
          <p>{connected ? "Discover a movie and watch it in your room. The host can start playback solo; guests can follow the shared session." : "Browse movies and watch directly on this site. Free4Talk is optional—open the app inside a room whenever you want to watch together."}</p>
          <div className="hero-actions">
            <button className="primary-button" onClick={() => document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" })}>
              <Play size={17} fill="currentColor" /> Explore movies
            </button>
            {connected && participant?.role === "OWNER" && <button className="secondary-button" onClick={() => window.dispatchEvent(new CustomEvent("movie:create-room"))}>
              <Users size={17} /> Start a watch party
            </button>}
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

      <section className="content-section" id="catalog">
        <div className="section-heading discovery-heading">
          <div>
            <span className="section-kicker">{isSearching ? "SEARCH RESULTS" : "TRENDING THIS WEEK"}</span>
            <h2>{isSearching ? `Results for “${deferredSearch.trim()}”` : "Discover movies"}</h2>
          </div>
          {isSearching && <button className="clear-search" onClick={clearSearch}><X size={14} /> Clear search</button>}
        </div>

        <form className="movie-search" onSubmit={(event) => event.preventDefault()} role="search">
          <Search size={18} />
          <input
            type="search"
            value={search}
            onChange={(event) => { setSearch(event.target.value); setSelectedGenre(null); }}
            placeholder="Search movies by title..."
            aria-label="Search movies by title"
          />
          {search && <button type="button" aria-label="Clear search" onClick={clearSearch}><X size={16} /></button>}
        </form>

        {!isSearching && genreQuery.data && (
          <div className="genre-list" aria-label="Filter movies by genre">
            <button className={selectedGenre === null ? "genre-chip selected" : "genre-chip"} onClick={() => setSelectedGenre(null)}>All genres</button>
            {genreQuery.data.slice(0, 9).map((genre) => (
              <button
                className={selectedGenre === genre.id ? "genre-chip selected" : "genre-chip"}
                key={genre.id}
                onClick={() => setSelectedGenre(selectedGenre === genre.id ? null : genre.id)}
              >{genre.name}</button>
            ))}
          </div>
        )}

        {hasShortSearch ? (
          <div className="catalog-state"><Search size={25} /><strong>Keep typing to search</strong><p>Enter at least two characters to find a movie.</p></div>
        ) : (
          <>
          <MovieGrid
            movies={visibleMovies}
            isLoading={activeQuery.isLoading || activeQuery.isFetching && !activeQuery.data}
            isError={activeQuery.isError}
            errorMessage={errorMessage}
            isEmpty={activeQuery.isSuccess && visibleMovies.length === 0}
            onRetry={() => void activeQuery.refetch()}
            onSelectMovie={setSelectedMovie}
          />
        {!hasShortSearch && activeQuery.hasNextPage && (
          <div className="load-more-wrap"><button className="secondary-button load-more-button" onClick={() => void activeQuery.fetchNextPage()} disabled={activeQuery.isFetchingNextPage}>
            {activeQuery.isFetchingNextPage ? "Loading more…" : "Load more movies"}
          </button></div>
        )}
        {activeQuery.isFetchNextPageError && <p className="load-more-error" role="alert">Could not load more movies. <button onClick={() => void activeQuery.fetchNextPage()}>Try again</button></p>}
        <MovieDetailsDialog movie={selectedMovie} onClose={() => setSelectedMovie(null)} onSelectMovie={setSelectedMovie} />
          </>
        )}
        <p className="catalog-attribution">Movie data and images provided by TMDB. This product is not endorsed or certified by TMDB.</p>
      </section>

      {connected && <section className="watch-banner" id="watch-together">
        <div className="watch-icon"><Users size={25} /></div>
        <div><span className="section-kicker">THE BEST SEAT IS A SHARED ONE</span><h2>Make it a movie night.</h2><p>Start a room, invite your Free4Talk friends, and watch in sync.</p></div>
        <button className="primary-button" onClick={() => window.dispatchEvent(new CustomEvent("movie:create-room"))}>Create watch party <span>→</span></button>
      </section>}

      <footer className="footer">
        <span className="brand small"><span className="brand-mark"><Film size={16} /></span> movie<span className="brand-dot">.</span></span>
        <span>{connected ? "Made for watching together on Free4Talk." : "Standalone movie discovery and playback."}</span>
        <span>{participant ? `Room role: ${participant.role}` : "Community movie nights"}</span>
      </footer>
    </main>
  );
}
