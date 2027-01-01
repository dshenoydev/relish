// Imported once from src/ui/TopBar.jsx (and by RouteLoading): sets <html data-heads> as the module loads, before the
// page first renders, and brings in the looks CSS site-wide.
import { readPicks, applyHeads } from "./store.js";
import "./looks.css";

applyHeads(readPicks());
