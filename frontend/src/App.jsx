import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home/Home";
import Results from "./pages/Results/Results";
import Details from "./pages/Details/Details";
import PostAd from "./pages/PostAd/PostAd";
import EditAd from "./pages/PostAd/EditAd";
import Profile from "./pages/Profile/Profile";
import Chat from "./components/Chat/Chat";
import RequireAuth from "./components/RequireAuth";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/results" element={<Results />} />
        <Route path="/details/:id" element={<Details />} />
        <Route
          path="/post-ad"
          element={
            <RequireAuth>
              <PostAd />
            </RequireAuth>
          }
        />
        <Route
          path="/edit-ad/:id"
          element={
            <RequireAuth>
              <EditAd />
            </RequireAuth>
          }
        />
        <Route
          path="/profile"
          element={
            <RequireAuth>
              <Profile />
            </RequireAuth>
          }
        />
        <Route
          path="/chat"
          element={
            <RequireAuth>
              <Chat />
            </RequireAuth>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
