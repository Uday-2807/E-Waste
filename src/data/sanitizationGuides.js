/**
 * Educational Data-Sanitization Guidelines & Interactive Checklists
 * Note: These checklists guide users through pre-collection data hygiene.
 * Completing these steps means "User marked complete", not certified verification.
 */
export const SANITIZATION_GUIDES = {
  windows: {
    id: "windows",
    name: "Windows PC / Laptop",
    subtitle: "Windows 10 / Windows 11 Systems",
    icon: "Monitor",
    overview: "Windows PCs store personal files, cached browser credentials, and Windows Hello biometrics. Proper sanitization requires cloud backup, Microsoft account decoupling, BitLocker review, and an OS reset with data cleaning enabled.",
    storageNotice: "Modern laptops frequently use NVMe/SATA SSDs. Traditional multi-pass zero-fill utilities (like DBAN) can cause unnecessary flash wear and fail to erase reserved over-provisioned blocks. Use Windows built-in Secure Erase or the drive manufacturer's UEFI utility (Samsung Magician, Crucial Executive, etc.) for hardware-level crypto-erase.",
    steps: [
      {
        id: "win-1",
        title: "Backup Essential Data & Licences",
        instruction: "Copy critical personal documents, photos, project repositories, and software license keys to an external encrypted hard drive or trusted cloud drive (OneDrive, Google Drive).",
        verificationTip: "Verify that backed-up files can be opened on a secondary computer before proceeding."
      },
      {
        id: "win-2",
        title: "Deauthorize Licensed Software",
        instruction: "Open applications with active device node locks (e.g. Adobe Creative Cloud, iTunes, Microsoft Office, Autodesk) and sign out / deauthorize this specific PC.",
        verificationTip: "Prevents losing software activations when setting up your future replacement machine."
      },
      {
        id: "win-3",
        title: "Unlink Microsoft Account & Cloud Sync",
        instruction: "Navigate to Windows Settings > Accounts > Your Info. Switch to a local administrator account or click 'Disconnect' to detach your Microsoft profile, Cortana, and OneDrive sync folders.",
        verificationTip: "Check that OneDrive status shows 'Disconnected'."
      },
      {
        id: "win-4",
        title: "Perform System Reset with Clean Drive",
        instruction: "Go to Settings > System > Recovery > 'Reset this PC'. Select 'Remove everything' -> 'Local reinstall' -> click 'Change settings' and turn 'Clean data?' to YES (thorough overwrite of disk sectors).",
        verificationTip: "The clean data option prevents standard forensic undelete utilities from restoring deleted files."
      },
      {
        id: "win-5",
        title: "Inspect Physical Expansion Ports",
        instruction: "Eject any inserted SD/MicroSD cards, USB wireless dongles for mice/keyboards, and remove DVD/Blu-Ray media from optical trays.",
        verificationTip: "Physically check all slots with a flashlight."
      }
    ]
  },
  mac: {
    id: "mac",
    name: "Apple Mac (macOS)",
    subtitle: "Apple Silicon (M1/M2/M3) & Intel Macs",
    icon: "Laptop",
    overview: "macOS uses hardware encryption tied to the Apple T2 Security Chip or Apple Silicon Secure Enclave. Sanitization safely destroys cryptographic volume keys, rendering data immediately unrecoverable.",
    storageNotice: "On Apple Silicon and T2 Macs, selecting 'Erase All Content and Settings' safely obliterates the internal volume encryption keys within seconds. Do not run legacy terminal zeroing scripts on internal Apple SSDs.",
    steps: [
      {
        id: "mac-1",
        title: "Create Time Machine or Cloud Backup",
        instruction: "Attach an external storage drive and complete a full Time Machine backup, or mirror your Documents & Desktop folders to iCloud Drive.",
        verificationTip: "Ensure 'Latest Backup' timestamp reflects current time."
      },
      {
        id: "mac-2",
        title: "Sign Out of Apple ID & iCloud",
        instruction: "Open System Settings > Click your Name (Apple ID) at top > scroll down and click 'Sign Out'. Ensure Find My Mac and Activation Lock are disabled.",
        verificationTip: "Disabling Activation Lock is mandatory for recyclers or schools to reuse hardware."
      },
      {
        id: "mac-3",
        title: "Deauthorize Music and TV Apps",
        instruction: "Open Apple Music or iTunes > Account > Authorizations > 'Deauthorize This Computer'. Enter your Apple ID password to confirm.",
        verificationTip: "Frees 1 of your 5 permitted computer activations."
      },
      {
        id: "mac-4",
        title: "Erase All Content and Settings",
        instruction: "On macOS Monterey or newer: Open System Settings > General > Transfer or Reset > 'Erase All Content and Settings'. Follow the onscreen Erase Assistant.",
        verificationTip: "The Mac will reboot to the multi-language 'Hello' welcome screen."
      },
      {
        id: "mac-5",
        title: "Unpair Bluetooth Peripherals",
        instruction: "If your Mac and keyboard/mouse remain in the same house, unpair Bluetooth devices under System Settings > Bluetooth to prevent accidental awake triggers.",
        verificationTip: "Turn off Bluetooth devices prior to packing."
      }
    ]
  },
  android: {
    id: "android",
    name: "Android Smartphone / Tablet",
    subtitle: "Samsung, Pixel, OnePlus, Xiaomi, etc.",
    icon: "Smartphone",
    overview: "Modern Android devices (Android 10+) enforce File-Based Encryption (FBE) by default. Performing a clean factory reset invalidates cryptographic master keys in the hardware keystore.",
    storageNotice: "Always remove your Google Account from Device Settings BEFORE initiating factory reset to avoid triggering Factory Reset Protection (FRP) lockouts for the recycler.",
    steps: [
      {
        id: "and-1",
        title: "Backup Contacts, Photos & Chats",
        instruction: "Run Google One backup in Settings > Google > Backup. Export WhatsApp / Signal chats to Google Drive or local storage.",
        verificationTip: "Check photos.google.com to verify your camera roll has completed syncing."
      },
      {
        id: "and-2",
        title: "Remove Google & OEM Accounts First",
        instruction: "Open Settings > Passwords & Accounts (or Users & Accounts) > Tap each Google Account and OEM account (Mi Account, Samsung Account) > Select 'Remove Account'.",
        verificationTip: "This is crucial to prevent FRP lock (device lock for subsequent users)."
      },
      {
        id: "and-3",
        title: "Remove Physical SIM & MicroSD Cards",
        instruction: "Use a SIM ejector tool to pop out the tray. Remove the telecom SIM card and any expandable MicroSD memory card.",
        verificationTip: "Store your SIM card in a safe place for your new phone."
      },
      {
        id: "and-4",
        title: "Perform Official Factory Data Reset",
        instruction: "Navigate to Settings > System (or General Management) > Reset Options > 'Erase all data (factory reset)' > Tap 'Erase all data' and confirm lock PIN.",
        verificationTip: "The phone will reboot to the initial language setup screen."
      }
    ]
  },
  iphone: {
    id: "iphone",
    name: "iPhone & iPad (iOS/iPadOS)",
    subtitle: "Apple iOS Devices",
    icon: "Tablet",
    overview: "iPhones feature hardware-accelerated AES-256 cryptographic erasure. When content is erased, the device wipes the effaceable storage keys, instantly rendering all NAND flash content undecipherable.",
    storageNotice: "You must turn off 'Find My' and Activation Lock. Devices received with Activation Lock enabled cannot be refurbished and will usually be restricted to shredding.",
    steps: [
      {
        id: "ios-1",
        title: "Complete iCloud Backup",
        instruction: "Connect to Wi-Fi and power. Go to Settings > [Your Name] > iCloud > 'iCloud Backup' > Tap 'Back Up Now'.",
        verificationTip: "Ensure 'Last successful backup' shows today's date."
      },
      {
        id: "ios-2",
        title: "Unpair Apple Watch",
        instruction: "If you have an Apple Watch, open the Watch app on iPhone > All Watches > Info (i) > 'Unpair Apple Watch'. This creates a fresh watch backup automatically.",
        verificationTip: "Watch will automatically reset to pairing mode."
      },
      {
        id: "ios-3",
        title: "Sign Out of iCloud and Store",
        instruction: "Go to Settings > [Your Name] > scroll to the very bottom and tap 'Sign Out'. Enter your Apple ID password to disable 'Find My'.",
        verificationTip: "Activation Lock is now safely removed."
      },
      {
        id: "ios-4",
        title: "Erase All Content and Settings",
        instruction: "Go to Settings > General > Transfer or Reset iPhone > Tap 'Erase All Content and Settings'. Tap Continue and confirm passcode.",
        verificationTip: "Device reboots to the multilingual 'Hello' screen."
      },
      {
        id: "ios-5",
        title: "Eject Physical SIM / Delete eSIM",
        instruction: "Eject physical SIM card tray. If using an eSIM, confirm deletion prompt during the Erase assistant (or keep eSIM if migrating to another device under same carrier).",
        verificationTip: "Inspect the SIM tray before packaging."
      }
    ]
  },
  storage: {
    id: "storage",
    name: "External Hard Drive & USB Drive",
    subtitle: "Mechanical HDDs, Portable SSDs & Flash Drives",
    icon: "HardDrive",
    overview: "External drives hold unencrypted archives and legacy backups. Sanitization requires choosing the appropriate method based on drive media (magnetic platter HDD vs solid state flash SSD).",
    storageNotice: "Magnetic HDDs should undergo multi-pass pseudorandom overwrites (e.g., NIST SP 800-88 Clear or DoD 5220.22-M). Solid State Drives (SSDs) should use manufacturer ATA Secure Erase or NVMe Format (Cryptographic Erase). When disposing of mechanically damaged or clicking drives containing sensitive enterprise data, professional physical degaussing or mechanical shredding is recommended.",
    steps: [
      {
        id: "str-1",
        title: "Verify No Active Working Data Remains",
        instruction: "Plug the drive in and review all partition directories to confirm you have transferred any active projects or family archives.",
        verificationTip: "Cross-check file counts on your target backup drive."
      },
      {
        id: "str-2",
        title: "Select Sanitization Tool by Drive Media",
        instruction: "For Spinning HDDs: Use open-source tools like Eraser (Windows) or 'diskutil secureErase' (Mac). For SSDs: Use the OEM's firmware utility or disk encryption volume key erasure.",
        verificationTip: "Do not use multi-pass magnetic wipe tools on flash SSDs as it causes unnecessary cell degradation."
      },
      {
        id: "str-3",
        title: "Execute Multi-Pass or Cryptographic Erase",
        instruction: "Perform at least a single full overwrite pass (writing zeroes or pseudo-random data across every LBA sector) or issue an NVMe Crypto-Erase command.",
        verificationTip: "Ensure tool reports 100% completion without unallocated bad sector errors."
      },
      {
        id: "str-4",
        title: "Seek Recycler Shredding for Inoperable Drives",
        instruction: "If the drive has broken heads, clicking noises, or burned controller boards, do not attempt to pry open platters at home. Request EcoLoop's verified industrial shredding service.",
        verificationTip: "Authorized recyclers shred drive platters down to < 10mm fragments under camera audit."
      }
    ]
  }
};

