# Personal website — English version

This folder is a complete, read-only website prepared from your `content (3).js` export. Your photograph is saved as `assets/portrait.jpg`. The old unfilled Education row was omitted. There is no language switcher or public editor.

## Upload using the GitHub website

1. Extract the downloaded ZIP on your computer.
2. Sign in to GitHub and create a public repository named `YOUR-USERNAME.github.io`, replacing `YOUR-USERNAME` with your actual GitHub username. Enable **Add README** when creating the repository so it starts with a main branch. If that repository already exists, open it instead.
3. In the repository, use **Add file → Upload files**. Drag the files and the `assets` folder from inside this extracted folder onto the upload page. Upload the contents, rather than the ZIP or an extra enclosing folder.
4. Enter a message such as `Add personal website` and save the upload to the `main` branch using the commit button.
5. Check that `index.html` appears directly in the repository root beside `app.js`, `content.js`, `profile-utils.js`, `styles.css`, and `assets/`. Keep the empty `.nojekyll` file too.
6. Open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/(root)`, and click **Save**.
7. Wait for the deployment, then use **Visit site** in the Pages settings. The address should be `https://YOUR-USERNAME.github.io/`. Publishing can take up to 10 minutes.

If you use a different repository name, your site will instead be at `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`. The relative asset paths support either address.

## Update later

Edit `content.js` to change the text, infobox, sections, and references. Update the relevant files in your repository and commit them; Pages republishes the website. The photograph can be replaced at `assets/portrait.jpg`.

The previous bilingual files and local authoring kit remain separate. The public site in this folder loads only the English profile.

## Files and rights

`index.html` supplies the page structure, `content.js` contains your profile, `app.js` renders the article and navigation, `profile-utils.js` contains display helpers, and `styles.css` contains the visual styles. The MIT license covers the template code. Your photograph and authored content retain their own rights.

Official instructions: [Create a Pages site](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site), [upload files](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository), and [configure publishing](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
