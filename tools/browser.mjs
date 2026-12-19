// Membuka browser tanpa jendela (profil sementara sendiri, tidak menyentuh profil pengguna).
// Author : Zainul - Engineer PT. Elmecon Multikencana
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';
const CALON = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].filter((p) => fs.existsSync(p));
export async function buka(args = []) {
  let err;
  for (const executablePath of CALON) { try { return await puppeteer.launch({ executablePath, headless: true, args }); } catch (e) { err = e; } }
  throw err;
}
