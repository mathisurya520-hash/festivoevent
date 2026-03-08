# Setup ngrok - Step by Step

## Step 1: Download ngrok

1. Go to: **https://ngrok.com/download**
2. Click **"Download for Windows"**
3. Extract the ZIP file
4. Copy `ngrok.exe` to your project folder:
   ```
   C:\Users\Bomathi\Downloads\final\
   ```

## Step 2: Make sure your server is running

Open a terminal and run:
```bash
npm start
```

You should see:
```
✓ Server listening on http://localhost:3001
```

**Keep this terminal open!**

## Step 3: Start ngrok

### Option A: Use the batch file (Easiest)
Double-click: `start-ngrok.bat`

### Option B: Manual command
Open a **NEW terminal** in your project folder and run:
```bash
ngrok http 3001
```

## Step 4: Get your public URL

You'll see output like:
```
Session Status                online
Account                       Your Name (Plan: Free)
Version                       3.x.x
Region                        United States (us)
Latency                       -
Web Interface                 http://127.0.0.1:4040
Forwarding                    https://abc123-def456.ngrok-free.app -> http://localhost:3001

Connections                   ttl     opn     rt1     rt5     p50     p90
                              0       0       0.00    0.00    0.00    0.00
```

**Copy the "Forwarding" URL:**
```
https://abc123-def456.ngrok-free.app
```

**That's your public link!** Share it with anyone!

## Step 5: Access your website

Open the ngrok URL in any browser, from anywhere:
```
https://abc123-def456.ngrok-free.app
```

## Important Notes:

1. **Keep both terminals open:**
   - Terminal 1: `npm start` (your server)
   - Terminal 2: `ngrok http 3001` (ngrok tunnel)

2. **URL changes each time:**
   - Free ngrok URLs change when you restart ngrok
   - For permanent URL, sign up for free ngrok account at https://dashboard.ngrok.com

3. **First time setup:**
   - ngrok may ask you to sign up (free)
   - Just create a free account and get your authtoken
   - Run: `ngrok config add-authtoken YOUR_TOKEN`

## Troubleshooting:

**"ngrok not found":**
- Make sure `ngrok.exe` is in your project folder
- Or add ngrok to your system PATH

**"Port 3001 already in use":**
- Make sure your server is running on port 3001
- Check: `npm start` should show port 3001

**"Connection refused":**
- Make sure your server is running first
- Then start ngrok




