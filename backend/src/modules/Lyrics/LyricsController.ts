import axios from 'axios';
import rescue from 'express-rescue';
import stringSimilarity from 'string-similarity';
import * as cheerio from 'cheerio';
import { Request, Response, Router } from 'express';
import { GeniusLyricsResponse } from './types';
import { StatusCodes } from 'http-status-codes';
import RequestError from '../../shared/RequestError';

const API_URL = 'https://api.genius.com';
const SEARCH_ENDPOINT = '/search';

class LyricsController {
  public router() {
    const router = Router();

    router.get('/:artist/:track', rescue(this.search));

    return router;
  }

  private normalize(str: string): string {
    return str
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
  
  private normalizeTrack(str: string): string {
    return this.normalize(
      str
        .replace(/\(feat\.?.*?\)/gi, '')
        .replace(/\(remastered.*?\)/gi, '')
        .replace(/-\s*(single|album|live).*$/gi, ''),
    );
  }

  private findTrackMatch(
    hits: GeniusLyricsResponse['response']['hits'],
    rawArtist: string,
    rawTrack: string,
  ) {
    let url: string | null = null;

    for (const x of hits) {
      if (x.type !== 'song') continue;

      const artist = this.normalize(rawArtist.replace(/\(.*?\)/g, ''));
      const track = this.normalizeTrack(rawTrack);

      const resArtist = this.normalize(x.result.primary_artist_names.replace(/\(.*?\)/g, ''));
      const resTrack = this.normalizeTrack(x.result.title);

      if (resArtist === artist && resTrack === track) {
        url = x.result.url;
      }

      const artistScore = stringSimilarity.compareTwoStrings(resArtist, artist);
      const trackScore = stringSimilarity.compareTwoStrings(resTrack, track);

      if (artistScore > .8 && trackScore > .8) {
        url = x.result.url;
      }
    }

    return url;
  }

  private async scrapeLyrics(url: string) {
    const { data } = await axios.get(url);
    const $ = cheerio.load(data);

    const lyricsContainer = $('[data-lyrics-container="true"]');
    lyricsContainer.map((_, el) => console.log($(el).text()));

    return lyricsContainer.text();
  }

  private search = async (req: Request, res: Response) => {
    const { artist, track } = req.params;
    const q = `${artist} by ${track}`;

    const { data } = await axios.get<GeniusLyricsResponse>(
      API_URL + SEARCH_ENDPOINT,
      {
        params: { q },
        headers: { Authorization: `Bearer ${process.env.GENIUS_ACCESS_TOKEN}` },
      },
    );

    const hits = data?.response?.hits || [];
    const url = this.findTrackMatch(hits, String(artist), String(track));

    if (url === null) {
      throw new RequestError(
        StatusCodes.NOT_FOUND,
        'No lyrics found for this song :(',
      );
    }

    const lyrics = await this.scrapeLyrics(url);

    res.status(StatusCodes.OK).json({ lyrics });
  };
}

export default LyricsController;
