import { Route, Routes } from 'react-router-dom';
import AppLayout from './layouts/AppLayout/AppLayout';
import CharactersLayout from './layouts/CharactersLayout/CharactersLayout';
import AboutPage from './pages/AboutPage/AboutPage';

export function App() {
  return (
    <Routes>
      <Route path="/" element={<AppLayout />}>
        <Route path="characters" element={<CharactersLayout />}>
          <Route path=":characterId" element={<div>Character details</div>} />
        </Route>

        <Route path="about" element={<AboutPage />} />
      </Route>
    </Routes>
  );
}
