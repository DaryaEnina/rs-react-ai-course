import type { Character } from '../../../../types/character';
import CharacterCard from '../CharacterCard/CharacterCard';
import './CharacterList.scss';

interface CharacterListProps {
  characters: Character[];
}

const CharacterList = ({ characters }: CharacterListProps) => {
  return (
    <div className="characters-grid">
      {characters.map((character) => (
        <CharacterCard key={character.id} character={character} />
      ))}
    </div>
  );
};

export default CharacterList;
