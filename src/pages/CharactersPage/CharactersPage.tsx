import CharacterList from './components/CharacterList/CharacterList';
import Pagination from './components/Pagination/Pagination';
import { useCharacters } from './hooks/useCharacters';
import { usePagination } from './hooks/usePagination';
import { useCharacterSearch } from './hooks/useCharacterSearch';
import './CharactersPage.scss';

const INVALID_PAGE_MESSAGE = 'Page not found. Invalid page number.';

const CharactersPage = () => {
  const { currentPage, isPageValid, handlePageChange } = usePagination();
  const { searchQuery, handleSearchChange } = useCharacterSearch();

  const { characters, isLoading, error, totalPages } = useCharacters(
    currentPage,
    searchQuery,
    isPageValid,
  );

  if (!isPageValid) {
    return <p role="alert">{INVALID_PAGE_MESSAGE}</p>;
  }

  if (isLoading) {
    return <p>Loading characters...</p>;
  }

  if (currentPage > totalPages) {
    return <p role="alert">{INVALID_PAGE_MESSAGE}</p>;
  }

  if (error) {
    return <p role="alert">{error}</p>;
  }

  return (
    <div className="characters-page">
      <h2>Characters</h2>
      <label>
        Search characters
        <input
          type="search"
          value={searchQuery}
          onChange={(event) => handleSearchChange(event.target.value)}
          placeholder="Enter character name..."
        />
      </label>
      <CharacterList characters={characters} />
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
      />
    </div>
  );
};

export default CharactersPage;
