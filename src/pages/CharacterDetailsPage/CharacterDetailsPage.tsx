import { useParams, useSearchParams, Link } from 'react-router-dom';
import { useCharacter } from './hooks/useCharacter';
import './CharacterDetailsPage.scss';

const CharacterDetailsPage = () => {
  const { characterId } = useParams();
  const [searchParams] = useSearchParams();
  const id = Number(characterId);

  const { character, isLoading, error } = useCharacter(id);

  const closeParams = new URLSearchParams(searchParams);
  const closeUrl = `/characters?${closeParams.toString()}`;

  if (isLoading) {
    return <output>Loading character...</output>;
  }

  return (
    <div className="character-details-page">
      <Link to={closeUrl} className="character-details-close">
        Close
      </Link>

      {error && <p role="alert">{error}</p>}

      {character && (
        <div className="character-details-content">
          <img src={character.image} alt={character.name} />
          <h3>{character.name}</h3>
          <p>Species: {character.species}</p>
          <p>Status: {character.status}</p>
        </div>
      )}
    </div>
  );
};

export default CharacterDetailsPage;
