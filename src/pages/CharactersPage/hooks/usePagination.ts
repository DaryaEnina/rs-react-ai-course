import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

export const usePagination = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    if (searchParams.has('page')) return;

    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('page', '1');
    setSearchParams(nextParams, { replace: true });
  }, [searchParams, setSearchParams]);

  const pageParam = searchParams.get('page');
  const parsedPage = pageParam === null ? 1 : Number(pageParam);
  const isPageValid = Number.isInteger(parsedPage) && parsedPage > 0;
  const currentPage = isPageValid ? parsedPage : 1;

  const handlePageChange = (page: number) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('page', String(page));
    setSearchParams(nextParams);
  };

  return { currentPage, isPageValid, handlePageChange };
};
