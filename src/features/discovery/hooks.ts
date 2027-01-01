import { useQuery } from "@tanstack/react-query";
import { tmdbCatalog } from "../../integrations/metadata";

export const discoveryKeys = {
  all: ["movie-discovery"] as const,
  trending: (page: number) => [...discoveryKeys.all, "trending", page] as const,
  search: (query: string, page: number) => [...discoveryKeys.all, "search", query, page] as const,
  genres: () => [...discoveryKeys.all, "genres"] as const
};

export function useTrendingMovies(page = 1) {
  return useQuery({
    queryKey: discoveryKeys.trending(page),
    queryFn: () => tmdbCatalog.getTrendingMovies(page),
    staleTime: 10 * 60 * 1000
  });
}

export function useMovieSearch(query: string, page = 1) {
  const normalizedQuery = query.trim();
  return useQuery({
    queryKey: discoveryKeys.search(normalizedQuery, page),
    queryFn: () => tmdbCatalog.searchMovies(normalizedQuery, page),
    enabled: normalizedQuery.length >= 2,
    staleTime: 5 * 60 * 1000
  });
}

export function useMovieGenres() {
  return useQuery({
    queryKey: discoveryKeys.genres(),
    queryFn: () => tmdbCatalog.getGenres(),
    staleTime: 24 * 60 * 60 * 1000
  });
}
