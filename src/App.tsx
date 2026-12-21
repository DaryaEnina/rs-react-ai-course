import { Route, Routes } from 'react-router-dom';
import AppLayout from './layouts/AppLayout/AppLayout';
import CharactersLayout from './layouts/CharactersLayout/CharactersLayout';
import AboutPage from './pages/AboutPage/AboutPage';
import CharacterDetailsPage from './pages/CharacterDetailsPage/CharacterDetailsPage';
import NotFoundPage from './pages/NotFoundPage/NotFoundPage';

export function App() {
  return (
    <Routes>
      <Route path="/" element={<AppLayout />}>
        <Route path="characters" element={<CharactersLayout />}>
          <Route path=":characterId" element={<CharacterDetailsPage />} />
        </Route>

        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
