import { useEffect, useState } from "react";

const API = "http://localhost:5000";

export default function App() {
  const [movies, setMovies] = useState([]);
  const [picked, setPicked] = useState(null);
  const [results, setResults] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("browse"); // "browse" or "search"
  const [selectedMovie, setSelectedMovie] = useState(null); // For the popup
  const [currentMovieIndex, setCurrentMovieIndex] = useState(0); // For cycling through recommendations

  useEffect(() => {
    setLoading(true);
    fetch(`${API}/api/movies`)
      .then(r => r.json())
      .then(data => {
        setMovies(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const byMovie = async (id, hybrid = false) => {
    setLoading(true);
    setPicked(id);
    const path = hybrid ? `/api/recommend/hybrid/${id}` : `/api/recommend/by-movie/${id}`;
    const res = await fetch(API + path);
    const data = await res.json();
    setResults(data);
    setLoading(false);
    setCurrentMovieIndex(0); // Reset index when new recommendations are fetched
  };

  const byText = async () => {
    if (!query.trim()) return;
    
    setLoading(true);
    const res = await fetch(`${API}/api/recommend/by-text`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
    });
    const data = await res.json();
    setResults(data);
    setLoading(false);
    setCurrentMovieIndex(0); // Reset index when new recommendations are fetched
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      byText();
    }
  };

  // Function to show next recommended movie
  const showNextMovie = () => {
    if (results.length > 0) {
      setCurrentMovieIndex((prevIndex) => (prevIndex + 1) % results.length);
    }
  };

  // Function to show previous recommended movie
  const showPrevMovie = () => {
    if (results.length > 0) {
      setCurrentMovieIndex((prevIndex) => 
        prevIndex === 0 ? results.length - 1 : prevIndex - 1
      );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-100 py-8 px-4">
      <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden transition-all duration-500 hover:shadow-2xl">
        
        {/* Header */}
        <div className="p-8 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 text-white">
          <h1 className="text-4xl font-extrabold mb-2 flex items-center">
            <span className="mr-2 animate-bounce">🎬</span> 
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-yellow-300 via-pink-300 to-white">
              Movie Recommender
            </span>
          </h1>
          <p className="text-indigo-100 text-lg">
            Discover your next favorite movie with{" "}
            <span className="font-semibold">AI-powered recommendations</span>
          </p>
        </div>

        <div className="p-6 sm:p-10">
          
          {/* Tabs */}
          <div className="flex justify-center gap-6 border-b border-gray-200 mb-8">
            <button
              className={`relative py-2 px-6 font-semibold transition-colors duration-300 ${
                activeTab === "browse"
                  ? "text-indigo-600"
                  : "text-gray-500 hover:text-indigo-500"
              }`}
              onClick={() => setActiveTab("browse")}
            >
              Browse Movies
              {activeTab === "browse" && (
                <span className="absolute left-0 right-0 -bottom-1 h-0.5 bg-indigo-600 rounded-full"></span>
              )}
            </button>
            <button
              className={`relative py-2 px-6 font-semibold transition-colors duration-300 ${
                activeTab === "search"
                  ? "text-indigo-600"
                  : "text-gray-500 hover:text-indigo-500"
              }`}
              onClick={() => setActiveTab("search")}
            >
              Search
              {activeTab === "search" && (
                <span className="absolute left-0 right-0 -bottom-1 h-0.5 bg-indigo-600 rounded-full"></span>
              )}
            </button>
          </div>

          {/* Search Section */}
          <div className={`${activeTab !== "search" ? "hidden" : ""}`}>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <input
                  className="block w-full pl-12 pr-4 py-3 text-gray-800 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                  placeholder='e.g., "light sci-fi like Interstellar"'
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyPress={handleKeyPress}
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>
              <button 
                className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-lg shadow-md hover:scale-105 transform transition-all duration-300 disabled:opacity-50"
                onClick={byText}
                disabled={!query.trim()}
              >
                Search
              </button>
            </div>
            <p className="mt-3 text-sm text-gray-500">💡 Describe what kind of movie you're looking for</p>
          </div>

          {/* Movie Grid */}
          <div className={`${activeTab !== "browse" ? "hidden" : ""}`}>
            <h2 className="text-2xl font-semibold mb-6 text-gray-800">
              Pick a movie to get recommendations
            </h2>
            
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-14 w-14 border-t-4 border-indigo-600"></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {movies.map(m => (
                  <div
                    key={m.id}
                    className={`border rounded-xl p-4 transition-all duration-300 cursor-pointer transform hover:scale-105 hover:shadow-xl ${
                      picked === m.id ? "ring-2 ring-indigo-500 border-indigo-500" : "border-gray-200"
                    }`}
                    onClick={() => {
                      byMovie(m.id, false);
                      setSelectedMovie(m);
                    }}
                  >
                    <h3 className="font-bold text-gray-800 mb-2">{m.title}</h3>
                    <div className="text-xs text-gray-500 mb-2">{m.genres?.join(", ")}</div>
                    <div className="flex justify-between items-center mt-3">
                      <span className="text-xs font-medium text-gray-600">{m.year}</span>
                      <span className="flex items-center text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">
                        ⭐ {m.rating}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {picked && (
              <div className="mt-8 flex justify-center">
                <button 
                  className="px-6 py-3 bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-semibold rounded-lg shadow-lg hover:scale-105 transform transition-all duration-300"
                  onClick={() => byMovie(picked, true)}
                >
                  🔀 Try Hybrid Recommendations
                </button>
              </div>
            )}
          </div>

          {/* Results Section */}
          <div className="mt-12">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-semibold text-gray-800">Recommendations</h2>
              {results.length > 0 && (
                <span className="text-sm text-gray-500">{results.length} results</span>
              )}
            </div>
            
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-indigo-600"></div>
              </div>
            ) : results.length > 0 ? (
              <div className="space-y-6">
                {/* Navigation buttons for cycling through recommendations */}
                {results.length > 1 && (
                  <div className="flex justify-center gap-4 mb-4">
                    <button 
                      onClick={showPrevMovie}
                      className="px-4 py-2 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 transition-colors"
                    >
                      ← Previous
                    </button>
                    <span className="px-4 py-2 text-gray-600">
                      {currentMovieIndex + 1} / {results.length}
                    </span>
                    <button 
                      onClick={showNextMovie}
                      className="px-4 py-2 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 transition-colors"
                    >
                      Next →
                    </button>
                  </div>
                )}
                
                {/* Display current recommended movie based on index */}
                {results.length > 0 && (
                  <div 
                    key={results[currentMovieIndex].id} 
                    className="border border-gray-200 rounded-xl p-6 hover:shadow-xl transition-all duration-300 bg-white cursor-pointer"
                    onClick={() => setSelectedMovie(results[currentMovieIndex])}
                  >
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                      <div>
                        <h3 className="font-semibold text-lg text-gray-800">{results[currentMovieIndex].title}</h3>
                        <div className="text-sm text-gray-600">
                          {results[currentMovieIndex].genres?.join(" • ")} • {results[currentMovieIndex].year} • ⭐ {results[currentMovieIndex].rating}
                        </div>
                      </div>
                      <span className="text-xs font-medium bg-indigo-100 text-indigo-800 px-2 py-1 rounded-full">
                        score: {results[currentMovieIndex].score?.toFixed(3)}
                      </span>
                    </div>
                    <p className="text-gray-700 mt-3 text-sm">{results[currentMovieIndex].description}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
                <h3 className="mt-2 text-lg font-medium text-gray-900">No recommendations yet</h3>
                <p className="mt-1 text-gray-500">Select a movie or search for something to get recommendations.</p>
              </div>
            )}
          </div>
        </div>
        
        {/* Footer */}
        <div className="px-6 py-5 bg-gradient-to-r from-gray-100 to-gray-200 border-t text-center text-sm text-gray-600 shadow-inner">
          🎥 Movie Recommender System • <span className="font-medium">Powered by Embeddings AI</span>
        </div>
      </div>

      {/* Movie Detail Popup */}
      {selectedMovie && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white p-4 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800">{selectedMovie.title}</h2>
              <button 
                onClick={() => setSelectedMovie(null)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                &times;
              </button>
            </div>
            
            <div className="p-6">
              <div className="flex flex-col md:flex-row gap-6 mb-6">
                <div className="flex-1">
                  <div className="mb-4">
                    <span className="text-sm font-medium text-gray-500">Year</span>
                    <p className="text-lg">{selectedMovie.year}</p>
                  </div>
                  
                  <div className="mb-4">
                    <span className="text-sm font-medium text-gray-500">Genres</span>
                    <p className="text-lg">{selectedMovie.genres?.join(", ")}</p>
                  </div>
                  
                  <div className="mb-4">
                    <span className="text-sm font-medium text-gray-500">Rating</span>
                    <p className="text-lg flex items-center">
                      ⭐ {selectedMovie.rating}
                    </p>
                  </div>
                </div>
                
                {selectedMovie.score && (
                  <div className="md:w-1/3">
                    <div className="bg-indigo-50 p-4 rounded-lg">
                      <span className="text-sm font-medium text-indigo-700">Recommendation Score</span>
                      <p className="text-2xl font-bold text-indigo-800">{selectedMovie.score?.toFixed(3)}</p>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="mb-6">
                <span className="text-sm font-medium text-gray-500">Description</span>
                <p className="text-gray-700 mt-1">{selectedMovie.description}</p>
              </div>
              
              <div className="flex justify-end gap-3">
                <button 
                  onClick={() => setSelectedMovie(null)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
                >
                  Close
                </button>
                {results.length > 0 && (
                  <button 
                    onClick={() => {
                      byMovie(selectedMovie.id, false);
                      setSelectedMovie(null);
                    }}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                  >
                    Get Similar Movies
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}