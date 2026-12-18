import { Outlet } from 'react-router-dom';
import CharactersPage from '../../pages/CharactersPage/CharactersPage';
import './CharactersLayout.scss';

const CharactersLayout = () => {
  return (
    <section>
      <h2>Character Catalog</h2>

      <div className="characters-layout">
        <div className="characters-list">
          <CharactersPage />
        </div>

        <div className="character-details">
          <Outlet />
        </div>
      </div>
    </section>
  );
};

export default CharactersLayout;
