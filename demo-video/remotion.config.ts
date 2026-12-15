import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
// 1 on purpose: with 2 parallel tabs, headless Chrome sometimes captured tiled/garbled frames.
Config.setConcurrency(1);
