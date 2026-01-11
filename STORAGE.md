# LatticeBuilder Storage System

LatticeBuilder supports two storage modes: **Browser Storage** (IndexedDB) and **Local File System**.

## Storage Modes

### 1. Browser Storage (Default)
- Uses IndexedDB to store lattices in your browser
- Data persists across sessions but is tied to your browser
- No manual file management required
- Works in all modern browsers
- **Pros**: Automatic, no permissions needed
- **Cons**: Data is browser-specific, can be cleared with browser data

### 2. Local File System
- Saves lattices as JSON files in a folder on your computer
- Full control over your data with standard file system access
- Easy backup, version control, and sharing
- Data persists independently of your browser
- **Pros**: True local files, portable, easy to backup
- **Cons**: Requires browser permission, only works in compatible browsers

## Using Local File System

### Enabling Local File Storage

1. Click the **"Use Local Files"** button in the Toolbar's Storage section
2. Select or create a folder where you want to store your lattices
3. Grant permission when prompted
4. Your existing lattices will be loaded from the folder (if any exist)

### File Structure

When you enable local file storage, LatticeBuilder creates this structure:

```
YourChosenFolder/
├── lattices/
│   ├── abc123-uuid.json
│   ├── def456-uuid.json
│   └── ...
├── folders.json
└── settings.json
```

- **`lattices/`**: Contains one JSON file per saved lattice
- **`folders.json`**: Contains your folder organization data
- **`settings.json`**: Contains storage metadata

### Lattice File Format

Each lattice is saved as a JSON file with this structure:

```json
{
  "id": "unique-uuid",
  "name": "My Lattice",
  "description": "A description of this lattice",
  "tags": ["tag1", "tag2"],
  "folderId": "folder-id",
  "dateCreated": 1234567890,
  "dateModified": 1234567890,
  "latticeData": {
    "nodes": [...],
    "edges": [...]
  },
  "sageExport": "# SageMath code...",
  "executionResults": "=== Results ===\n...",
  "notes": "Research notes...",
  "thumbnail": "data:image/svg+xml;base64,..."
}
```

### Browser Compatibility

The File System Access API is supported in:
- Chrome/Edge 86+
- Opera 72+
- Safari 15.2+ (with limitations)

If your browser doesn't support it, the "Use Local Files" button won't appear.

### Permissions

When you first enable local file storage:
1. You'll see a browser permission dialog
2. Select a folder and click "Allow"
3. The app stores the permission (you won't be asked again unless you clear browser data)

### Switching Between Storage Modes

You can switch between storage modes at any time:

- **Browser → File System**: Your browser data stays intact, and files are created
- **File System → Browser**: Your files stay intact, and the app uses IndexedDB

The data doesn't automatically sync between modes. Choose one and stick with it, or manually export/import when switching.

## Best Practices

### For Browser Storage:
- Good for quick experiments and temporary work
- No setup required
- Remember to export important lattices

### For Local File Storage:
- Best for serious research and long-term projects
- Easy to backup (just copy the folder)
- Can use version control (git) on the folder
- Easy to share lattices (just share the JSON files)

### Backing Up Your Data

**Browser Storage:**
- No automatic backup
- Export lattices individually using "Export Sage"
- Clear browser data will delete everything

**Local File Storage:**
- Automatic backup via file system
- Copy the folder to backup
- Use cloud storage (Dropbox, Google Drive) for the folder
- Use git for version control

## Troubleshooting

### "Use Local Files" button doesn't appear
- Your browser doesn't support the File System Access API
- Use a compatible browser (Chrome, Edge, or recent Safari)

### Permission denied errors
- Grant permission when prompted
- Try selecting a different folder (some system folders are protected)
- Check folder permissions in your operating system

### Data not appearing after enabling file system
- Make sure you selected the correct folder
- Check if the folder contains a `lattices/` subdirectory
- Verify JSON files are valid (not corrupted)

### Switching back to browser storage doesn't show my data
- Browser storage and file storage are independent
- Data doesn't auto-sync between modes
- You need to manually load lattices if switching modes
