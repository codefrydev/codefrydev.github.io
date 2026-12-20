# Creating a New Section

Example for a new section named `store`:

1. **Content**: Create `content/store/_index.md`:
   ```yaml
   ---
   title: "Store"
   date: 2025-07-07T00:00:00Z
   ---
   ```

2. **Data**: Create `data/store.yaml`:
   ```yaml
   data:
     - name: "Water Reminder"
       icon: "cfd-waterreminder"
       url: "https://play.google.com/"
   ```

3. **Layout**: Create `layouts/store/store.html` with your section HTML.
