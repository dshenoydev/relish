// Words are no longer wrapped here: engine.js (started once by TermHost in App) marks every word at every mention on
// every page, so a new page gets openable words with no code. These pass-throughs stay for the pages that call them.
export const glossify = (text) => text;
export const capFor = () => Infinity;
export const useGlossify = () => glossify;
export const GlossaryScope = ({ children }) => children;
export const Glossed = ({ text }) => text;
