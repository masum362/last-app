# VPS Deployment Guide (Ubuntu 24.04 LTS)

একটি নতুন VPS (Virtual Private Server) কেনা থেকে শুরু করে সেখানে Backend (Node.js/Express বা Django), Frontend (React/Next.js) লাইভ করা এবং Domain Connect করে SSL (HTTPS) সেটআপ করার সম্পূর্ণ প্রক্রিয়া।

এই গাইডে উদাহরণ হিসেবে ব্যবহার করা হয়েছে:

- **Operating System:** Ubuntu 24.04 LTS
- **Backend:** Node.js + Express
- **Frontend:** React (Vite)
- **Web Server:** Nginx
- **Process Manager:** PM2
- **SSL:** Let's Encrypt (Certbot)
- **Version Control:** Git & GitHub

---

## Step 1: VPS-এ Connect হওয়া (SSH Connection)

VPS কেনার পর সাধারণত নিচের তথ্যগুলো পাওয়া যাবে:

- IP Address (যেমন: `103.xxx.xxx.xx`)
- Username (সাধারণত `root`)
- Password

### Windows / Linux / macOS

Terminal অথবা PowerShell ওপেন করে নিচের কমান্ডটি রান করুন:

```bash
ssh root@YOUR_SERVER_IP
```

প্রথমবার কানেক্ট করার সময় নিচের মেসেজ আসতে পারে:

```bash
Are you sure you want to continue connecting (yes/no)?
```

`yes` লিখে Enter দিন।

এরপর VPS-এর Password দিন।

**Note:** Password টাইপ করার সময় স্ক্রিনে কোনো কিছু দেখা যাবে না। এটি স্বাভাবিক।

সফলভাবে কানেক্ট হলে নিচের মতো Terminal Prompt দেখতে পাবেন:

```bash
root@your-server-name:~#
```

---

## Step 2: Server Update & Required Software Installation

সার্ভারে কানেক্ট হওয়ার পর প্রথমে সিস্টেম আপডেট এবং প্রয়োজনীয় সফটওয়্যার ইনস্টল করতে হবে।

### 2.1 System Update

```bash
apt update && apt upgrade -y
```

### 2.2 Git এবং Nginx Install

```bash
apt install git nginx -y
```

### 2.3 Node.js এবং npm Install

Node.js-এর সর্বশেষ LTS Version ইনস্টল করতে:

```bash
curl -fsSL https://deb.nodesource.com/setup_lts.x | bash -
apt install -y nodejs
```

### 2.4 PM2 Install

PM2 ব্যবহার করে Backend Application সার্ভারে সবসময় চালু রাখা যায়।

```bash
npm install -g pm2
```

### Installation Verification

```bash
node -v
npm -v
git --version
nginx -v
pm2 -v
```

---

## Step 3: Firewall (UFW) Setup

সার্ভারের নিরাপত্তার জন্য প্রয়োজনীয় Port-গুলো Allow করতে হবে।

```bash
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw enable
```

Firewall Enable করার সময় `y` লিখে Enter দিন।

### Verification

```bash
ufw status
```

নিচের মতো Output দেখতে পাবেন:

```bash
OpenSSH       ALLOW
Nginx Full    ALLOW
```

**Important:** SSH Port Allow না করে Firewall Enable করবেন না। অন্যথায় VPS থেকে বিচ্ছিন্ন হয়ে যেতে পারেন।

---

## Step 4: GitHub থেকে Project Clone ও Backend Deploy

সাধারণত Server-এর Project-গুলো `/var/www/` Directory-তে রাখা হয়।

### 4.1 Project Clone

```bash
cd /var/www

git clone https://github.com/your-username/your-repo.git

cd your-repo/backend
```

### 4.2 Install Dependencies

```bash
npm install
```

### 4.3 Environment Variables Setup

```bash
nano .env
```

নিচের মতো Environment Variables যুক্ত করুন:

```env
PORT=5000
DATABASE_URL=your_database_url
JWT_SECRET=your_secret_key
NODE_ENV=production
```

Save করার নিয়ম:

- `Ctrl + O` → Save
- `Enter` → Confirm
- `Ctrl + X` → Exit

**Security:** `.env` ফাইল কখনো GitHub-এ Push করবেন না।

### 4.4 Backend Run with PM2

উদাহরণ হিসেবে Backend Entry File যদি `server.js` হয়:

```bash
pm2 start server.js --name "my-backend"
```

PM2 Configuration Save করুন:

```bash
pm2 save
pm2 startup
```

`pm2 startup` রান করার পর Terminal যে অতিরিক্ত Command দেখাবে সেটি Copy করে Execute করুন।

### PM2 Useful Commands

```bash
pm2 status
pm2 logs my-backend
pm2 restart my-backend
pm2 stop my-backend
pm2 delete my-backend
```

---

## Step 5: Frontend Build

এবার React (Vite) Frontend-এর Production Build তৈরি করতে হবে।

### 5.1 Frontend Directory

```bash
cd /var/www/your-repo/frontend
```

### 5.2 Install Dependencies

```bash
npm install
```

### 5.3 Environment Variables

```bash
nano .env
```

API URL যুক্ত করুন:

```env
VITE_API_URL=https://api.yourdomain.com
```

অথবা একই Domain-এর `/api` ব্যবহার করলে:

```env
VITE_API_URL=/api
```

### 5.4 Production Build

```bash
npm run build
```

Build সফল হলে `dist` নামে একটি Directory তৈরি হবে।

```bash
ls
```

**Note:** Create React App ব্যবহার করলে Build Directory-এর নাম হবে `build`।

---

## Step 6: Domain Connect (DNS Setup)

আপনার Domain Provider (Namecheap, GoDaddy, Cloudflare ইত্যাদি)-এর DNS Management Panel-এ যান।

নিচের DNS Records যুক্ত করুন:

| Type | Name / Host | Value / IPv4 | TTL |
|---|---|---|---|
| A | `@` | VPS IP Address | Auto |
| A | `www` | VPS IP Address | Auto |
| A | `api` | VPS IP Address | Auto |

উদাহরণ:

| Type | Host | Value |
|---|---|---|
| A | `@` | `103.xxx.xxx.xx` |
| A | `www` | `103.xxx.xxx.xx` |
| A | `api` | `103.xxx.xxx.xx` |

### DNS Verification

```bash
ping yourdomain.com
```

DNS Resolution যাচাই করার জন্য:

```bash
dig yourdomain.com +short
dig api.yourdomain.com +short
```

DNS Propagation হতে কয়েক মিনিট থেকে কখনো কখনো ২৪-৪৮ ঘণ্টাও লাগতে পারে।

---

## Step 7: Nginx Configuration

Nginx ব্যবহার করে Frontend এবং Backend-এর Request আলাদাভাবে Handle করা হবে।

### 7.1 Create Nginx Configuration

```bash
nano /etc/nginx/sites-available/myproject
```

### 7.2 Frontend Configuration

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    root /var/www/your-repo/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### 7.3 Backend Configuration

একই Nginx Configuration File-এ নিচের Server Block যুক্ত করুন:

```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:5000;

        proxy_http_version 1.1;

        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;

        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        proxy_cache_bypass $http_upgrade;
    }
}
```

**Note:** এখানে `5000` হচ্ছে Backend Application-এর Port।

### 7.4 Enable Nginx Configuration

```bash
ln -s /etc/nginx/sites-available/myproject /etc/nginx/sites-enabled/
```

Default Configuration প্রয়োজন না হলে Remove করতে পারেন:

```bash
rm /etc/nginx/sites-enabled/default
```

### 7.5 Test Nginx Configuration

```bash
nginx -t
```

সফল হলে নিচের মতো Output আসবে:

```bash
syntax is ok
test is successful
```

### 7.6 Restart Nginx

```bash
systemctl restart nginx
```

এখন Browser-এ Visit করুন:

- http://yourdomain.com
- http://api.yourdomain.com

---

## Step 8: SSL Certificate (HTTPS) Setup

Website-এ HTTPS Enable করার জন্য Let's Encrypt ব্যবহার করব।

### 8.1 Install Certbot

```bash
apt install certbot python3-certbot-nginx -y
```

### 8.2 Generate SSL Certificate

```bash
certbot --nginx -d yourdomain.com -d www.yourdomain.com -d api.yourdomain.com
```

এরপর:

1. Email Address দিন।
2. Terms and Conditions Accept করুন।
3. HTTP থেকে HTTPS Redirect করার Option থাকলে Redirect নির্বাচন করুন।

### 8.3 SSL Verification

Browser-এ Visit করুন:

- https://yourdomain.com
- https://www.yourdomain.com
- https://api.yourdomain.com

সবগুলো Domain-এ HTTPS কাজ করছে কিনা যাচাই করুন।

### 8.4 SSL Auto Renewal Test

Let's Encrypt Certificate সাধারণত ৯০ দিনের জন্য Valid থাকে।

Auto Renewal Test:

```bash
certbot renew --dry-run
```

---

## Step 9: Future Project Update (Deployment Workflow)

Project-এ নতুন Code Push করার পর VPS-এ SSH দিয়ে Connect হয়ে Update করতে পারবেন।

### 9.1 Pull Latest Code

```bash
cd /var/www/your-repo

git pull origin main
```

### 9.2 Backend Update

```bash
cd /var/www/your-repo/backend

npm install

pm2 restart my-backend
```

### 9.3 Frontend Update

```bash
cd /var/www/your-repo/frontend

npm install

npm run build
```

Frontend-এর Build সম্পন্ন হলে Nginx-এর মাধ্যমে নতুন Build Serve হবে। সাধারণত Nginx Restart করার প্রয়োজন নেই।

---

## Useful Server Commands

| Command | Description |
|---|---|
| `htop` | Server Resource Monitoring |
| `df -h` | Disk Usage |
| `free -h` | RAM Usage |
| `uptime` | Server Uptime |
| `systemctl status nginx` | Nginx Status |
| `systemctl restart nginx` | Restart Nginx |
| `nginx -t` | Test Nginx Configuration |
| `pm2 status` | PM2 Process Status |
| `pm2 logs` | Application Logs |
| `ufw status` | Firewall Status |
| `reboot` | Restart Server |

---

## Important Security Checklist

- [ ] SSH Key Authentication Setup করা।
- [ ] Root Login Disable করার আগে নতুন Sudo User দিয়ে SSH Login Test করা।
- [ ] Strong Password ব্যবহার করা।
- [ ] Firewall Enable রাখা।
- [ ] শুধুমাত্র প্রয়োজনীয় Port Open রাখা।
- [ ] `.env` ফাইল GitHub-এ Push না করা।
- [ ] Database Public Access বন্ধ রাখা।
- [ ] Database Backup রাখা।
- [ ] Regular Server Updates করা।
- [ ] SSL Auto Renewal Test করা।
- [ ] Application Logs নিয়মিত Check করা।

---

## Deployment Architecture

```text
                 Internet
                    |
                    |
              Domain (DNS)
                    |
                    |
                VPS Server
                    |
                    |
                  Nginx
                    |
          +---------+---------+
          |                   |
          |                   |
    yourdomain.com      api.yourdomain.com
          |                   |
          |                   |
     React (Vite)         Node.js / Express
          |                   |
       Static Files        PM2 Process
                              |
                              |
                           Database
```

**Final Result:**

- `https://yourdomain.com` → Frontend Application
- `https://www.yourdomain.com` → Frontend Application
- `https://api.yourdomain.com` → Backend API

এভাবেই একটি VPS-এ Frontend, Backend এবং Domain সহ সম্পূর্ণ Full Stack Application Production-এ Deploy করা যায়।