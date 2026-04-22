import React, { useCallback, useState } from 'react';
import { Dialog } from './Dialog';
import { MicVocalIcon, X } from 'lucide-react';
import { Button } from './Button';
import { searchLyrics } from '../api/lyrics';
import { Loader } from './Loader';

type Props = {
  artist: string;
  title: string;
};

const LyricsDialog: React.FC<Props> = ({ artist, title }) => {
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);

  const [lyrics, setLyrics] = useState('');
  const storedKey = `lyrics_${artist}_${title}`;

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await searchLyrics(artist, title);

      if (data) {
        setLyrics(data.lyrics);
        sessionStorage.setItem(storedKey, data.lyrics);
      }
    } finally {
      setLoading(false);
    }
  }, [artist, storedKey, title]);

  const closeDialog = useCallback(() => setShow(false), []);
  const openDialog = useCallback(() => {
    setShow(true);

    const stored = sessionStorage.getItem(storedKey);
    if (stored) {
      setLyrics(stored);
    } else {
      fetchData();
    }
  }, [fetchData, storedKey]);

  const renderDialog = () => (
    <Dialog show={show} onHide={closeDialog}>
      <Dialog.Header className="text-xl text-zinc-100 w-full flex justify-between items-center pb-2 border-b border-zinc-700/30">
        <div>
          <p>{title} Lyrics</p>
          <p className='text-zinc-400 text-xs'>Lyrics can be wrong or inaccurate</p>
        </div>
        <button onClick={closeDialog}>
          <X size={18} className="text-zinc-100" />
        </button>
      </Dialog.Header>
      <Dialog.Body className="w-full my-4 text-zinc-100 whitespace-pre-line overflow-y-scroll">
        {loading ? (
          <div className="my-20">
            <Loader />
          </div>
        ) : (
          lyrics
        )}
      </Dialog.Body>
      <Dialog.Footer className="w-full flex justify-end gap-2">
        <Button
          variant="secondary-light"
          className="rounded-lg bg-zinc-700 px-3 py-2 text-sm text-zinc-100 hover:bg-zinc-600/80"
          onClick={closeDialog}
        >
          Close
        </Button>
      </Dialog.Footer>
    </Dialog>
  );

  return (
    <>
      {show ? renderDialog() : null}
      <button
        className="cursor-pointer text-zinc-400 hover:text-zinc-100 flex justify-center"
        title="Lyrics"
        onClick={openDialog}
      >
        <MicVocalIcon size={18} />
      </button>
    </>
  );
};

export { LyricsDialog };
