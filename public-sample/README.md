# PressCheck public sample

This static page plays back a completed inspection of the fictional Orbit Club card pack. It uses the normalized images and the unchanged PDF and JSON reports produced by PressCheck.

Start the local PressCheck app, choose **Try Example** with the default defective pair, then select **Run Check**. Pass its completed artifact folder to the builder from the repository root.

```sh
python3 scripts/build_public_sample.py data/inspections/<inspection-id>
python3 -m http.server 8765 --bind 127.0.0.1 --directory outputs/presscheck-public-sample
```

Open `http://127.0.0.1:8765/presscheck/` for local review. To publish, serve the generated `outputs/presscheck-public-sample/presscheck/` folder from the intended document root. The bundle contains the application and font licenses. It has no upload, inspection-job or report API endpoints.
