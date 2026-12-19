import { Outlet } from 'react-router-dom';
import CharactersPage from '../../pages/CharactersPage/CharactersPage';
import './CharactersLayout.scss';

const CharactersLayout = () => {
  return (
    <section>
      <div className="characters-layout">
        <div className="character-details">
          <Outlet />
        </div>

        <div className="characters-list">
          <CharactersPage />
        </div>
      </div>
    </section>
  );
};

export default CharactersLayout;
