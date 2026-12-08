# tree-lib

This library provides tree recommendations for different climate change scenarios.

## Data

Data for tree type projections is provided as a [CSV file](./data/projections.csv) and needs to be converted into an sqlite database to be usable by the library.

1. Install NodeJS, pnpm, vercel CLI and Docker Compose. NVM recommended.
2. Install dependencies: `pnpm install`
3. Stop postgres if it is already running: `sudo service postgresql stop`
4. Run transformation: `pnpm run data:stop`, then `pnpm run data:start`. This generates the sqlite database with most of the non-spatial data and tables. This downloads the necessary spatial data and writes it in the database. This step should take approx. 8 minutes. The full log of the build is written into `lib/data/data:start_log.txt`.

### NaiS

NaiS data is provided as CSV files and imported into the PostgreSQL database for further processing. New data needs to be converted to UTF-8 encoding with the following command: `iconv -f ISO-8859-1 -t UTF-8 [source].csv > [target].csv`

## Vector Tiles

Spatial data is downloaded from different sources and imported into the database. To add or update spatial data have a look into `data/spatial`. For the app we generate one vector tileset using the following commands:

1. Transform data as described in [Data](#data). CAUTION: data.geo.admin.ch files are [downloaded via docker](https://github.com/geops/tree-app/blob/master/lib/data/spatial/1-import.sh#L63), which might cause issues with file permissions. After the first run, you might need to adjust the permissions of the unzipped folders (e.g. `sudo chmod 777 altitudinal_zones_1995`) and rerun this step. Before the next step, check `lib/data/data:start_log.txt` for errors
2. Remove all geojson files from data/spatial/export folder: `find data/spatial/export -type f -name "*.geojson" -delete`
3. Export spatial data to GeoJSON files (takes approx. 25 minutes, can be up to 50 minutes depending on your system specs): `pnpm run data:spatial:export`
4. Transform GeoJSON files to single vector tileset (approx. 5 minutes): `pnpm run data:spatial:tile`
5. Generate font glyphs for Mapbox GL: `npm run data:spatial:fonts` (you need to use an earlier node version for this, e.g. node 16 --> `nvm use 16`)
6. Deploy tiles local by running `pnpm run data:spatial:deploy:local` and change REACT_APP_VECTOR_TILES_ENDPOINT to localhost in `.env` (reload new endppoint with `pnpm dev`)
7. Deploy tiles to a webserver or to Vercel (currently maintained by geOps) running `pnpm run data:spatial:deploy` followed by `vercel alias set [deployment-url] [custom-domain]` (custom domain either `tiles.tree-app.ch`, `tiles-staging.tree-app.ch`). The geops vercel team needs to be active locally (use https://vercel.com/docs/cli/switch) for this step. You might be prompted to select the vercel project during the deployment process (needs to be done on first deployment, creates a `.vercel` folder)
8. ONLY do this step when the tiles change for production! Change version number in [sw.ts](https://github.com/geops/tree-app/blob/master/sw.ts#L37) to clear the tile cache and deploy repository changes. During development, either test with localhost (completely bypassing the service worker) or use incognito mode to test fresh vercel deployments and avoid caching issues.

## Excluding specific canton data

Forest type data from any of the canton datasets can be excluded by commenting out the corresponding line in the [import file](https://github.com/geops/tree-app/blob/master/lib/data/spatial/1-import.sh#L55) and rebuilding the tiles.

## Adding new SHAPE/GeoPackage files

New data (e.g. for a new canton) is provided in the [Seafile-Sharepoint](https://data.int.geops.com/lib/7eb78755-e8bf-46fc-ba1d-3c4d104a6cad/file/045_BaTool/Standortskarten) and may need to be adjusted in QGIS. Once ready the folder containing the files needs to be extracted into [lib/sata/spatial](https://github.com/geops/tree-app/tree/master/lib/data/spatial) folder (the import script does this automatically, but to avoid issues with read/write access we recommentd to extract and import manually). Then add the folder name in the [.gitignore](https://github.com/geops/tree-app/blob/master/lib/.gitignore) file.

## Adding/Updating static PDFs (tree types, Solothurn forest types, etc.)

Some Tree-App content is provided via PDFs, which are uploaded to vercel and handled in tree-app by the service worker for offline mode. When the PDFs need to be updated follow these steps:

- Ensure there is a `.vercel` folder in the folder you want to upload (update), containing a `.project.json` with `{"projectId":"[project ID here]","orgId":"[geops organisation ID here]"}` as content (specifies the vercel project)
  - For the Solothurn forest types in [/lib/data/profiles/so](https://github.com/geops/tree-app/tree/master/lib/data/profiles/so), the project is https://vercel.com/geops/tree-app-data-so.
  - For the tree types in [/lib/data/treetypes](https://github.com/geops/tree-app/tree/master/lib/data/treetypes), the project is https://vercel.com/geops/tree-app-data-treetypes.
  - Add future PDF hosting vercel projects here...
- A proxy project https://vercel.com/geops/tree-app-data redirects the requests to the project deployments to use the same domain https://data.tree-app.ch/. When adding a new project with new PDFs, ensure to add the new project to the proxy project as well in [/lib/data/public/vercel.json](https://github.com/geops/tree-app/tree/master/lib/data/public/vercel.json).
  - For the Solothurn forest types, the final endpoint is `https://data.tree-app.ch/profiles/so/forest-types`.
  - For the tree types, the final endpoint is `https://data.tree-app.ch/treetypes`.
- Create a new `list.txt` (or get the previous file from the PDF endpoint at https://data.tree-app.ch/{path-to-data}/list.txt), containing the EXACT names of the PDFs to be uploaded. The file should contain one PDF name per line, without any additional information or special characters.
- Place the new PDFs in a new folder along with the `list.txt` file. The folder on the same level as the vercel.json file will also be deployed in this structure (e.g. `/lib/data/profiles/so/forest-types` --> `{deployment url}/forest-types/{name}.pdf|list.txt`).
- Deploy the new PDFs to vercel using the deploy commands:
  - `pnpm data:so:deploy` for Solothurn forest type PDFs.
  - `pnpm data:treetypes:deploy` for tree type PDFs.
- You can test the new PDFs by using the resulting deployment url in `.env` locally
- Update service-worker [sw.js](https://github.com/geops/tree-app/blob/master/src/sw.js)
  - If you add a new project hosting PDFs, you need to add the cache, version, cache fetch etc. in the code
  - If you update an existing project, you need to change the version number in the service worker to ensure the new PDFs are downloaded (e.g. `currentSoPdfVersion`)
- Create a branch on gh and merge to ensure the service-worker downloads the new version of PDFs

## Bugs

Please use the [GitHub issue tracker](https://github.com/geops/tree-app/issues) for all bugs and feature requests. Before creating a new issue, do a quick search to see if the problem has been reported already.

## Development

- Use Node.js 22 LTS for linting. From this directory, run `pnpm lint` to check
  library sources, or `pnpm lint --fix` to apply fixes. ESLint 9 uses the shared
  geOps rules through [eslint.config.mjs](./eslint.config.mjs).
- Run `pnpm run test:watch` to continuously test in development.
- Use [Angular Commit Message Conventions](https://github.com/angular/angular.js/blob/master/DEVELOPERS.md#-git-commit-guidelines) for commit messages.
