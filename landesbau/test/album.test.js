// Sammelalbum: was hineinkommt, wie gezählt wird und dass zwei Geräte einander nichts wegnehmen (Sachsen)
import { pruefe } from './pruefe-album.js';

await pruefe({
  da: [['g', 'dresden:frauenkirche'], ['g', 'dresden:ruine'], ['d', 'dresden:ruine'], ['f', 'gana:wall']], fehlt: [['d', 'dresden:frauenkirche'], ['i', 'leipzig:voelki']],
  hoechstens: 30, bau: 'dresden:frauenkirche', klein: 'riesa:kirche', burg: 'gana', stadt: 'dresden', berg: 'fichtelberg',
});
