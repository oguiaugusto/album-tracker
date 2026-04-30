import React, { useCallback, useState } from 'react';
import { Dialog } from './Dialog';
import { MicVocalIcon, X } from 'lucide-react';
import { Button } from './Button';
import { searchLyrics } from '../api/lyrics';
import { Loader } from './Loader';

type Props = {
  albumId: number;
  trackId: number;
  artist: string;
  track: string;
};

const NO_LYRICS = 'No lyrics found for this song :(';

const LyricsDialog: React.FC<Props> = ({ albumId, trackId, artist, track }) => {
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);

  const [lyrics, setLyrics] = useState('');
  const skipKey = `skip_lyrics_${artist}/${track}`;

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await searchLyrics({ albumId, trackId, artist, track });

      if (data) {
        setLyrics(data.lyrics);
      } else {
        setLyrics(NO_LYRICS);
        sessionStorage.setItem(skipKey, 'true');
      }
    } finally {
      setLoading(false);
    }
  }, [albumId, artist, skipKey, track, trackId]);

  const closeDialog = useCallback(() => setShow(false), []);
  const openDialog = useCallback(() => {
    setShow(true);

    if (sessionStorage.getItem(skipKey) !== 'true') {
      fetchData();
    } else {
      setLyrics(NO_LYRICS);
    }
  }, [fetchData, skipKey]);

  const renderDialog = () => (
    <Dialog show={show} onHide={closeDialog}>
      <Dialog.Header className="text-xl text-zinc-100 w-full flex justify-between items-center pb-2 border-b border-zinc-700/30">
        <div>
          <p>{track} Lyrics</p>
          <p className="text-zinc-400 text-xs">
            Lyrics can be wrong or inaccurate
          </p>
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
