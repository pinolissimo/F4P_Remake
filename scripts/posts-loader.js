/**
 * VDS Hostinger deploy — Posts bootstrap (bundled Engine 5 editorial stack)
 * No /engine/ alias — all paths relative to site root via ./src/
 */
import "../src/components/editorial/vds-post-card/vds-post-card.js";
import "../src/components/editorial/vds-post-modal/vds-post-modal.js";
import "../src/components/editorial/vds-posts-slider/vds-posts-slider.js";

export { getPosts, clearDataCache } from "../src/core/data/VDSDataService.js";
export { VDSLanguageManager } from "../src/core/data/VDSLanguageManager.js";
