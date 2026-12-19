import { Link, useSearchParams } from 'react-router-dom';
import type { Character } from '../../../../types/character';
import './CharacterCard.scss';

interface CharacterCardProps {
  character: Character;
}

const CharacterCard = ({ character }: CharacterCardProps) => {
  const [searchParams] = useSearchParams();

  const detailParams = new URLSearchParams(searchParams);

  if (!detailParams.has('page')) {
    detailParams.set('page', '1');
  }

  return (
    <Link to={`/characters/${character.id}?${detailParams.toString()}`} className="character-card">
      <img src={character.image} alt={character.name} />

      <div className="character-card-content">
        <h3>{character.name}</h3>
        <p>{character.species}</p>
        <span className="character-status">{character.status}</span>
      </div>
    </Link>
  );
};

export default CharacterCard;
