import { LoaderCircle } from 'lucide-react';
import React from 'react';

const Loader: React.FC = () => {
  return (
    <LoaderCircle className='animate-spin w-7 h-7 text-zinc-200 m-auto' />
  );
};

export { Loader };
