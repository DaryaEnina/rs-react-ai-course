import type { Character } from '../../../../types/character';
import './CharacterCard.scss';

interface CharacterCardProps {
  character: Character;
}

const CharacterCard = ({ character }: CharacterCardProps) => {
  return (
    <article className="character-card">
      <img src={character.image} alt={character.name} />

      <div className="character-card-content">
        <h3>{character.name}</h3>
        <p>{character.species}</p>
        <span className="character-status">{character.status}</span>
      </div>
    </article>
  );
};

export default CharacterCard;
