// Screenshots a local preview page at phone size (390 x 845 at 2x).  Usage: node snap.mjs preview.html out.png
import puppeteer from 'puppeteer-core'; import path from 'path'; import {pathToFileURL} from 'url';
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--allow-file-access-from-files']});
const p=await b.newPage();await p.setViewport({width:390,height:845,deviceScaleFactor:2});
await p.goto(pathToFileURL(path.resolve(process.argv[2])).href,{waitUntil:'networkidle0'});await p.screenshot({path:process.argv[3]});await b.close();console.log('saved',process.argv[3]);
