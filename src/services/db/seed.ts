/**
 * NEXUS Database Seed Script
 *
 * Populates the database with rich, realistic demo data.
 * IDEMPOTENT: safe to run multiple times — deletes then re-inserts all
 * tables except progress, which is upserted.
 *
 * Run: npx tsx src/services/db/seed.ts
 */

import { eq } from "drizzle-orm";
import { db } from "./index";
import {
  progress,
  learningPaths,
  lessons,
  dailyActivity,
  achievements,
  agentActivity,
  tutorMessages,
  notes,
  gardenPlants,
  reviewItems,
  challengeRecords,
  notifications,
  grokpediaArticles,
  grokpediaSources,
  grokpediaBacklinks,
} from "./schema";
import { seedReviews } from "./seed-reviews";
import { MOCK_ARTICLES, MOCK_SOURCES } from "../grokpedia/mock-articles";
import { detectAndCreateBacklinks } from "../grokpedia/backlinks";
import { rebuildFTSIndex } from "../grokpedia/fts";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const TODAY = new Date("2026-03-17");

function daysAgo(n: number): string {
  const d = new Date(TODAY);
  d.setDate(d.getDate() - n);
  return d.toISOString().split("T")[0];
}

function daysAgoIso(n: number): string {
  const d = new Date(TODAY);
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

function log(msg: string): void {
  console.log(`[seed] ${msg}`);
}

// ---------------------------------------------------------------------------
// 0. Wipe tables in dependency order (leaves, then parents)
// ---------------------------------------------------------------------------

log("Clearing existing data...");

// Grokpedia (must clear before base article table)
db.delete(grokpediaBacklinks).run();
db.delete(grokpediaSources).run();
db.delete(grokpediaArticles).run();

db.delete(notifications).run();
db.delete(challengeRecords).run();
db.delete(reviewItems).run();
db.delete(tutorMessages).run();
db.delete(agentActivity).run();
db.delete(notes).run();
db.delete(achievements).run();
db.delete(dailyActivity).run();
db.delete(gardenPlants).run();
db.delete(lessons).run();
db.delete(learningPaths).run();

log("Tables cleared.");

// ---------------------------------------------------------------------------
// 1. Progress — upsert the single default row
// ---------------------------------------------------------------------------

const DEFAULT_ID = "default";

const existingProgress = db
  .select()
  .from(progress)
  .where(eq(progress.id, DEFAULT_ID))
  .get();

if (existingProgress) {
  db.update(progress)
    .set({
      totalXp: 4850,
      currentLevel: 7,
      currentStreak: 12,
      longestStreak: 18,
      totalLessonsCompleted: 28,
      totalLabsCompleted: 5,
      totalHours: 42,
      lastActiveDate: daysAgo(0),
      dailyGoalXp: 100,
      streakFreezes: 2,
      skillsJson: [
        "variables",
        "functions",
        "loops",
        "arrays",
        "linux-basics",
        "file-permissions",
        "docker-basics",
        "networking-intro",
      ],
    })
    .where(eq(progress.id, DEFAULT_ID))
    .run();
  log("Progress row updated.");
} else {
  db.insert(progress)
    .values({
      id: DEFAULT_ID,
      totalXp: 4850,
      currentLevel: 7,
      currentStreak: 12,
      longestStreak: 18,
      totalLessonsCompleted: 28,
      totalLabsCompleted: 5,
      totalHours: 42,
      lastActiveDate: daysAgo(0),
      dailyGoalXp: 100,
      streakFreezes: 2,
      skillsJson: [
        "variables",
        "functions",
        "loops",
        "arrays",
        "linux-basics",
        "file-permissions",
        "docker-basics",
        "networking-intro",
      ],
    })
    .run();
  log("Progress row inserted.");
}

// ---------------------------------------------------------------------------
// 2. Learning Paths
// ---------------------------------------------------------------------------

db.insert(learningPaths)
  .values([
    {
      id: "path-rust",
      title: "Rust Programming Fundamentals",
      domain: "cs",
      difficulty: "2",
      estimatedHours: 15,
      status: "active",
      startedAt: daysAgoIso(25),
    },
    {
      id: "path-docker",
      title: "Docker & Container Security",
      domain: "security",
      difficulty: "2",
      estimatedHours: 12,
      status: "active",
      startedAt: daysAgoIso(20),
    },
    {
      id: "path-python",
      title: "Python for Data Science",
      domain: "ai-ml",
      difficulty: "1",
      estimatedHours: 8,
      status: "active",
      startedAt: daysAgoIso(14),
    },
  ])
  .run();

log("Learning paths inserted.");

// ---------------------------------------------------------------------------
// 3 + 4. Lessons with real contentJson
// ---------------------------------------------------------------------------

// --- path-rust lessons ---

db.insert(lessons)
  .values([
    {
      id: "lesson-rust-1",
      pathId: "path-rust",
      order: 1,
      title: "What is Rust?",
      type: "concept",
      status: "completed",
      xpReward: 50,
      masteryScore: 92,
      objectives: [
        "Understand why Rust was created and what problems it solves",
        "Compare Rust to C, C++, and managed languages like Go",
        "Identify the three pillars: memory safety, speed, and fearless concurrency",
      ],
      startedAt: daysAgoIso(24),
      completedAt: daysAgoIso(24),
      contentJson: {
        content: `**Rust is a systems programming language that refuses to let you shoot yourself in the foot.**

Developed at Mozilla Research and first released in 2010, Rust was born out of frustration with C and C++. Those languages are fast but dangerously easy to misuse — dangling pointers, use-after-free bugs, and data races have caused billions of dollars in security incidents. Rust's designers asked: can we have C-level performance *and* memory safety without a garbage collector?

The answer is yes, and the mechanism is called the **ownership system** — a set of compile-time rules that track who owns a value, when it can be used, and when it gets freed. The compiler enforces these rules so strictly that entire classes of bugs simply cannot compile.

**The three pillars of Rust:**
- **Memory safety** — No null pointers, no dangling references, no buffer overflows. If it compiles, it's memory safe.
- **Performance** — Zero-cost abstractions. High-level code compiles down to the same machine instructions you'd write by hand.
- **Fearless concurrency** — The ownership model prevents data races at compile time, making concurrent code as safe as single-threaded code.

\`\`\`bash
# Install Rust via rustup (the official toolchain manager)
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# Verify installation
rustc --version   # rustc 1.75.0 (or newer)
cargo --version   # cargo 1.75.0

# Create your first project
cargo new hello_rust
cd hello_rust
cargo run
\`\`\`

Rust consistently wins the Stack Overflow Developer Survey's "most loved language" category — developers who use it overwhelmingly want to keep using it. That's not an accident. Once you internalize ownership, writing safe, fast code starts to feel natural.

Practice: Install Rust using the command above, create a new project with \`cargo new\`, and run it. What does the default program print?`,
      },
    },
    {
      id: "lesson-rust-2",
      pathId: "path-rust",
      order: 2,
      title: "Variables & Mutability",
      type: "concept",
      status: "completed",
      xpReward: 50,
      masteryScore: 88,
      objectives: [
        "Declare variables with let and understand immutability by default",
        "Use mut to make variables mutable",
        "Understand shadowing and when to use it over mut",
      ],
      startedAt: daysAgoIso(23),
      completedAt: daysAgoIso(23),
      contentJson: {
        content: `**In Rust, variables are immutable by default — and that's a feature, not a limitation.**

Most languages let you reassign variables freely. Rust makes you opt into mutability by writing \`mut\`. This seems annoying at first, but it pays off: when you see a variable without \`mut\`, you know for certain it will never change. That knowledge is invaluable when reading unfamiliar code.

\`\`\`rust
fn main() {
    // Immutable binding — cannot be reassigned
    let x = 5;
    println!("x is {x}");
    // x = 6;  // ERROR: cannot assign twice to immutable variable

    // Mutable binding — can be reassigned
    let mut y = 10;
    y = 20;
    println!("y is now {y}");

    // Shadowing — a different concept from mutation
    let z = "hello";
    let z = z.len();   // z is now a usize (integer), not a &str
    println!("z is {z}");
}
\`\`\`

**Shadowing vs. mutation:**
- \`mut\` allows you to change a variable's value but the *type* stays fixed
- Shadowing (\`let x = ...\`) creates a brand new binding and can change the type
- Shadowing is useful when you want to transform a value in a few steps without inventing new names

**Type inference:** Rust infers types from context. You rarely need to write the type explicitly, but you can:

\`\`\`rust
let count: u32 = 0;
let ratio: f64 = 3.14;
let message: &str = "hello";
let flag: bool = true;
\`\`\`

Constants are a third option — declared with \`const\`, they must have an explicit type and are evaluated at compile time:

\`\`\`rust
const MAX_CONNECTIONS: u32 = 1000;
const PI: f64 = 3.14159265358979;
\`\`\`

Practice: Write a small program that declares an immutable variable, shadows it with a different type, and prints both values. Then add a mutable variable and change it three times.`,
      },
    },
    {
      id: "lesson-rust-3",
      pathId: "path-rust",
      order: 3,
      title: "Functions & Control Flow",
      type: "tutorial",
      status: "completed",
      xpReward: 75,
      masteryScore: 85,
      objectives: [
        "Define functions with typed parameters and explicit return types",
        "Use if/else, loop, while, and for expressions",
        "Understand that control flow constructs are expressions that return values",
      ],
      startedAt: daysAgoIso(22),
      completedAt: daysAgoIso(22),
      contentJson: {
        content: `**Rust functions are strict about types — every parameter and return value must be annotated.**

Unlike languages with type inference on function signatures, Rust requires explicit types for function parameters and return values. This is intentional: functions form the public contract of your code, and their types should be obvious without inference.

\`\`\`rust
// A function that takes two i32s and returns an i32
fn add(a: i32, b: i32) -> i32 {
    a + b   // No semicolon — this is an expression, and its value is returned
}

// A function that returns nothing (implicitly returns unit type ())
fn greet(name: &str) {
    println!("Hello, {name}!");
}

fn main() {
    let sum = add(3, 7);
    println!("3 + 7 = {sum}");   // prints: 3 + 7 = 10
    greet("world");               // prints: Hello, world!
}
\`\`\`

**Expressions vs. statements:** This is one of Rust's most important distinctions.
- Statements end with \`;\` and return nothing
- Expressions produce a value — the last expression in a block is the block's value
- \`return\` is available but usually only used for early returns

\`\`\`rust
// if is an expression — you can use its result directly
let temperature = 22;
let weather = if temperature > 20 { "warm" } else { "cold" };
println!("It's {weather} today");

// Loops
for i in 0..5 {
    print!("{i} ");   // prints: 0 1 2 3 4
}

// loop with break value
let mut counter = 0;
let result = loop {
    counter += 1;
    if counter == 10 {
        break counter * 2;   // break with a value
    }
};
println!("Result: {result}");   // prints: Result: 20
\`\`\`

Practice: Write a function \`fizzbuzz(n: u32) -> String\` that returns "Fizz" for multiples of 3, "Buzz" for multiples of 5, "FizzBuzz" for both, and the number as a string otherwise. Call it in a loop from 1 to 20.`,
      },
    },
    {
      id: "lesson-rust-4",
      pathId: "path-rust",
      order: 4,
      title: "Practice: First Functions",
      type: "lab",
      status: "completed",
      xpReward: 200,
      masteryScore: 95,
      labTemplateId: "cs-hello-world",
      objectives: [
        "Write and call Rust functions with multiple parameters",
        "Use control flow to solve a programming challenge",
        "Run and test your code with cargo",
      ],
      startedAt: daysAgoIso(21),
      completedAt: daysAgoIso(21),
      contentJson: { labTemplateId: "cs-hello-world" },
    },
    {
      id: "lesson-rust-5",
      pathId: "path-rust",
      order: 5,
      title: "Ownership & Borrowing",
      type: "concept",
      status: "completed",
      xpReward: 50,
      masteryScore: 78,
      objectives: [
        "Explain Rust's ownership rules and why they exist",
        "Distinguish between move semantics and copy semantics",
        "Use references (&) to borrow without transferring ownership",
      ],
      startedAt: daysAgoIso(19),
      completedAt: daysAgoIso(19),
      contentJson: {
        content: `**Ownership is Rust's superpower — it's how Rust achieves memory safety without a garbage collector.**

Every value in Rust has exactly one owner. When the owner goes out of scope, the value is automatically dropped (freed). No garbage collector needed — the compiler inserts the cleanup code for you.

\`\`\`rust
fn main() {
    let s1 = String::from("hello");
    let s2 = s1;   // s1 is MOVED into s2 — s1 is no longer valid

    // println!("{s1}");  // ERROR: value borrowed here after move
    println!("{s2}");     // OK

    let n1: i32 = 42;
    let n2 = n1;   // i32 is Copy — n1 is still valid
    println!("{n1} {n2}");  // OK: 42 42
}
\`\`\`

**The three ownership rules:**
1. Each value has exactly one owner
2. There can only be one owner at a time
3. When the owner goes out of scope, the value is dropped

**Borrowing with references:**

Instead of moving a value, you can *borrow* it with \`&\`. A reference lets you use a value without taking ownership.

\`\`\`rust
fn length(s: &String) -> usize {
    s.len()   // s is borrowed — we don't own it, won't drop it
}

fn main() {
    let s = String::from("hello world");
    let len = length(&s);    // pass a reference, not the value
    println!("'{s}' has {len} characters");  // s is still valid here
}
\`\`\`

**Mutable references:** You can have either one mutable reference OR any number of immutable references — never both at the same time. This rule eliminates data races.

\`\`\`rust
let mut s = String::from("hello");
let r = &mut s;
r.push_str(", world");
println!("{r}");  // hello, world
\`\`\`

Practice: Write a function that takes a \`&str\` and returns how many vowels it contains. This exercises borrowing: you read the string without taking ownership.`,
      },
    },
    {
      id: "lesson-rust-6",
      pathId: "path-rust",
      order: 6,
      title: "Review: Rust Basics",
      type: "quiz",
      status: "completed",
      xpReward: 150,
      masteryScore: 80,
      objectives: [
        "Demonstrate understanding of variables, ownership, and functions",
        "Identify and correct common Rust compiler errors",
      ],
      startedAt: daysAgoIso(17),
      completedAt: daysAgoIso(17),
      contentJson: {},
    },
    {
      id: "lesson-rust-7",
      pathId: "path-rust",
      order: 7,
      title: "Structs & Enums",
      type: "concept",
      status: "in_progress",
      xpReward: 50,
      objectives: [
        "Define and instantiate structs with named fields",
        "Create enums with and without associated data",
        "Implement methods on structs using impl blocks",
      ],
      startedAt: daysAgoIso(1),
      contentJson: {
        content: `**Structs and enums are Rust's primary tools for creating custom data types.**

A struct groups related data together under a single name. Unlike classes in OOP languages, Rust structs don't inherit — they're pure data carriers, and behavior is added separately via \`impl\` blocks.

\`\`\`rust
// Define a struct
struct User {
    username: String,
    email: String,
    sign_in_count: u64,
    active: bool,
}

// Instantiate it
let user1 = User {
    username: String::from("alice"),
    email: String::from("alice@example.com"),
    sign_in_count: 1,
    active: true,
};

println!("User: {}", user1.username);
\`\`\`

**Adding methods with impl:**

\`\`\`rust
struct Rectangle {
    width: f64,
    height: f64,
}

impl Rectangle {
    // Associated function (like a static method) — no self
    fn new(width: f64, height: f64) -> Rectangle {
        Rectangle { width, height }
    }

    // Method — takes &self as first parameter
    fn area(&self) -> f64 {
        self.width * self.height
    }

    fn is_square(&self) -> bool {
        self.width == self.height
    }
}

let rect = Rectangle::new(10.0, 5.0);
println!("Area: {}", rect.area());       // Area: 50
println!("Square: {}", rect.is_square()); // Square: false
\`\`\`

**Enums — more powerful than you expect:**

Rust enums can carry data, making them a powerful alternative to class hierarchies.

\`\`\`rust
enum Shape {
    Circle(f64),              // radius
    Rectangle(f64, f64),      // width, height
    Triangle(f64, f64, f64),  // three sides
}

fn area(shape: &Shape) -> f64 {
    match shape {
        Shape::Circle(r) => std::f64::consts::PI * r * r,
        Shape::Rectangle(w, h) => w * h,
        Shape::Triangle(a, b, c) => {
            let s = (a + b + c) / 2.0;
            (s * (s-a) * (s-b) * (s-c)).sqrt()
        }
    }
}
\`\`\`

Practice: Define a \`Color\` enum with variants \`Red\`, \`Green\`, \`Blue\`, and \`Custom(u8, u8, u8)\`. Write a function that returns the hex string for any color.`,
      },
    },
    {
      id: "lesson-rust-8",
      pathId: "path-rust",
      order: 8,
      title: "Pattern Matching",
      type: "tutorial",
      status: "available",
      xpReward: 75,
      objectives: [
        "Use match expressions to handle all variants of an enum",
        "Apply destructuring in patterns to extract values",
        "Use if let as a concise alternative to match for single patterns",
      ],
      contentJson: {},
    },
    {
      id: "lesson-rust-9",
      pathId: "path-rust",
      order: 9,
      title: "Error Handling",
      type: "concept",
      status: "locked",
      xpReward: 50,
      objectives: [
        "Understand Result<T, E> and Option<T> types",
        "Use the ? operator to propagate errors",
        "Distinguish between recoverable and unrecoverable errors",
      ],
      contentJson: {},
    },
    {
      id: "lesson-rust-10",
      pathId: "path-rust",
      order: 10,
      title: "Final Project",
      type: "lab",
      status: "locked",
      xpReward: 200,
      objectives: [
        "Build a complete command-line tool in Rust",
        "Apply ownership, structs, enums, and error handling together",
        "Write and pass automated test cases",
      ],
      contentJson: {},
    },

    // --- path-docker lessons ---

    {
      id: "lesson-docker-1",
      pathId: "path-docker",
      order: 1,
      title: "What are Containers?",
      type: "concept",
      status: "completed",
      xpReward: 50,
      masteryScore: 90,
      objectives: [
        "Explain the difference between containers and virtual machines",
        "Understand how Linux namespaces and cgroups enable isolation",
        "Identify when containers are the right tool",
      ],
      startedAt: daysAgoIso(19),
      completedAt: daysAgoIso(19),
      contentJson: {
        content: `**Containers are isolated processes, not tiny virtual machines.**

Before containers, deploying software meant either shipping a full VM image (slow, heavy) or dealing with "works on my machine" problems when environments differed. Containers solve this by packaging an application with its dependencies into a portable unit that runs consistently anywhere.

**Containers vs. Virtual Machines:**

| Feature | Container | Virtual Machine |
|---------|-----------|-----------------|
| Startup time | Milliseconds | Minutes |
| Size | Megabytes | Gigabytes |
| Isolation | Process-level | Hardware-level |
| Overhead | Minimal | Significant |
| Kernel | Shared with host | Own kernel |

**How containers work under the hood:**

Linux containers use two kernel features:
- **Namespaces** — isolate what a process can *see* (filesystem, network, processes, users)
- **cgroups** — limit what a process can *use* (CPU, memory, disk I/O)

\`\`\`bash
# You can see containers are just processes
docker run -d --name myapp nginx
ps aux | grep nginx   # The nginx process is right there on the host

# Namespaces make it feel isolated
docker exec myapp ps aux   # Only sees its own processes
\`\`\`

**The container lifecycle:**

\`\`\`
Image (read-only template)
  └── Container (running instance, adds writable layer)
        └── Stopped container (state preserved until removed)
\`\`\`

Practice: Run \`docker run hello-world\` and trace exactly what happened: Docker pulled the image, created a container, ran the process, and printed output. Then run \`docker ps -a\` to see the stopped container.`,
      },
    },
    {
      id: "lesson-docker-2",
      pathId: "path-docker",
      order: 2,
      title: "Docker Fundamentals",
      type: "tutorial",
      status: "completed",
      xpReward: 75,
      masteryScore: 85,
      objectives: [
        "Run containers with docker run and manage them with stop/rm",
        "Inspect containers with docker inspect, logs, and exec",
        "Understand port mapping and volume mounts",
      ],
      startedAt: daysAgoIso(18),
      completedAt: daysAgoIso(18),
      contentJson: {
        content: `**The docker CLI is your primary interface — master it and you master containers.**

The most important commands form a natural workflow: pull an image, run a container, inspect it, and clean it up. Let's build muscle memory for each.

\`\`\`bash
# Pull an image without running it
docker pull ubuntu:22.04

# Run interactively (i = interactive, t = TTY, rm = auto-remove on exit)
docker run -it --rm ubuntu:22.04 bash

# Run in background (detached)
docker run -d --name webserver nginx

# Map port 8080 on host to port 80 in container
docker run -d -p 8080:80 --name mysite nginx
curl http://localhost:8080   # Works!

# Mount a local directory into the container
docker run -d -p 8080:80 -v $(pwd)/html:/usr/share/nginx/html nginx
\`\`\`

**Inspecting running containers:**

\`\`\`bash
docker ps                           # List running containers
docker ps -a                        # Include stopped containers
docker logs webserver               # View stdout/stderr
docker logs -f webserver            # Follow live logs
docker exec -it webserver bash      # Get a shell inside
docker inspect webserver            # Full JSON metadata
docker stats                        # Live resource usage
\`\`\`

**Lifecycle management:**

\`\`\`bash
docker stop webserver               # SIGTERM → SIGKILL after 10s
docker start webserver              # Restart a stopped container
docker rm webserver                 # Delete stopped container
docker rm -f webserver              # Force-stop and delete
docker rmi nginx                    # Remove an image
docker system prune                 # Remove all unused resources
\`\`\`

Practice: Run an nginx container, confirm it serves a page on port 8080, read its access logs, execute \`ls /etc/nginx\` inside it, and then cleanly stop and remove it.`,
      },
    },
    {
      id: "lesson-docker-3",
      pathId: "path-docker",
      order: 3,
      title: "Building Images",
      type: "tutorial",
      status: "completed",
      xpReward: 75,
      masteryScore: 82,
      objectives: [
        "Write a Dockerfile with common instructions (FROM, RUN, COPY, CMD)",
        "Build images with docker build and tag them",
        "Understand image layers and how to minimize image size",
      ],
      startedAt: daysAgoIso(16),
      completedAt: daysAgoIso(16),
      contentJson: {
        content: `**A Dockerfile is a recipe — each instruction adds a layer to your image.**

Docker builds images layer by layer. Each \`RUN\`, \`COPY\`, and \`ADD\` instruction creates a new layer. Layers are cached, so unchanged steps don't re-run. Understanding layers is the key to fast builds and small images.

\`\`\`dockerfile
# Start from an official base image
FROM node:20-alpine

# Set working directory (creates it if it doesn't exist)
WORKDIR /app

# Copy dependency files first (better cache utilization)
COPY package.json package-lock.json ./

# Install dependencies (cached unless package.json changes)
RUN npm ci --only=production

# Copy application source
COPY src/ ./src/

# Expose the port the app listens on (documentation only)
EXPOSE 3000

# The command that runs when the container starts
CMD ["node", "src/index.js"]
\`\`\`

\`\`\`bash
# Build the image, tag it as myapp:latest
docker build -t myapp:latest .

# Build with a specific tag
docker build -t myapp:1.0.0 .

# Inspect layer sizes
docker history myapp:latest
\`\`\`

**Optimizing image size:**

\`\`\`dockerfile
# Bad: installs git (200 MB) just to clone a repo
RUN apt-get install git && git clone ...

# Better: use multi-stage builds to discard build tools
FROM golang:1.21 AS builder
WORKDIR /build
COPY . .
RUN go build -o myapp

FROM scratch              # Minimal base — only the binary
COPY --from=builder /build/myapp /myapp
CMD ["/myapp"]
\`\`\`

**Key Dockerfile best practices:**
- Use official base images (alpine variants for small size)
- Put frequently-changing instructions last (to maximize cache hits)
- Use \`.dockerignore\` to exclude \`node_modules\`, \`.git\`, etc.
- Run as a non-root user in production
- One process per container

Practice: Write a Dockerfile for a simple Python Flask app. Use a multi-stage build to keep the final image small. Build it, run it, and check its size with \`docker image ls\`.`,
      },
    },
    {
      id: "lesson-docker-4",
      pathId: "path-docker",
      order: 4,
      title: "Container Security Basics",
      type: "concept",
      status: "completed",
      xpReward: 50,
      masteryScore: 88,
      objectives: [
        "Identify the main container security risks (escape, privilege escalation)",
        "Configure containers to run as non-root users",
        "Use read-only filesystems and dropped capabilities",
      ],
      startedAt: daysAgoIso(14),
      completedAt: daysAgoIso(14),
      contentJson: {
        content: `**Containers share the host kernel — that changes the security equation dramatically.**

Unlike VMs, a container breakout means an attacker is on your host OS. Container security is therefore critical infrastructure security. The good news: Docker gives you powerful tools to harden containers significantly.

**The biggest risk: running as root**

By default, containers run as root (uid 0). If an attacker breaks out, they have root on the host. Never allow this in production.

\`\`\`dockerfile
# Add this to your Dockerfile
RUN groupadd -r appuser && useradd -r -g appuser appuser
USER appuser
\`\`\`

\`\`\`bash
# Verify — should not say root
docker exec myapp whoami   # should print: appuser
\`\`\`

**Linux capabilities:** Root is not monolithic — it's a collection of ~40 distinct capabilities. Drop what you don't need.

\`\`\`bash
# Drop all capabilities, add back only what's needed
docker run \
  --cap-drop ALL \
  --cap-add NET_BIND_SERVICE \
  --read-only \
  --tmpfs /tmp \
  myapp
\`\`\`

**Read-only filesystem:** If your app doesn't write to disk, make the container read-only.

\`\`\`bash
docker run --read-only --tmpfs /tmp myapp
# /tmp is writable (tmpfs = RAM), rest is read-only
\`\`\`

**Resource limits:** Prevent a container from consuming all host resources.

\`\`\`bash
docker run \
  --memory 512m \
  --cpus 0.5 \
  --pids-limit 100 \
  myapp
\`\`\`

**Security checklist:**
- Run as non-root user
- Drop all capabilities, add back only required ones
- Use read-only root filesystem
- Set memory, CPU, and PID limits
- Scan images for CVEs with \`docker scout cves\`
- Use distroless or scratch base images for minimal attack surface

Practice: Audit a running container with \`docker inspect\` — check whether it's running as root, what capabilities it has, and whether resource limits are set.`,
      },
    },
    {
      id: "lesson-docker-5",
      pathId: "path-docker",
      order: 5,
      title: "File Permissions Lab",
      type: "lab",
      status: "completed",
      xpReward: 200,
      masteryScore: 100,
      labTemplateId: "sec-file-permissions",
      objectives: [
        "Audit file permissions inside a running container",
        "Fix setuid binaries and world-writable directories",
        "Verify changes with automated security checks",
      ],
      startedAt: daysAgoIso(12),
      completedAt: daysAgoIso(12),
      contentJson: { labTemplateId: "sec-file-permissions" },
    },
    {
      id: "lesson-docker-6",
      pathId: "path-docker",
      order: 6,
      title: "Security Quiz",
      type: "quiz",
      status: "in_progress",
      xpReward: 150,
      objectives: [
        "Identify security misconfigurations from Dockerfile snippets",
        "Select the correct docker run flags for a hardened container",
      ],
      startedAt: daysAgoIso(1),
      contentJson: {},
    },
    {
      id: "lesson-docker-7",
      pathId: "path-docker",
      order: 7,
      title: "Network Isolation",
      type: "concept",
      status: "available",
      xpReward: 50,
      objectives: [
        "Create custom bridge networks for container isolation",
        "Understand when to use host networking vs. bridge vs. none",
        "Implement network policies to restrict container communication",
      ],
      contentJson: {},
    },
    {
      id: "lesson-docker-8",
      pathId: "path-docker",
      order: 8,
      title: "Security Hardening Lab",
      type: "lab",
      status: "locked",
      xpReward: 200,
      objectives: [
        "Build a hardened container from a vulnerable baseline",
        "Pass all checks: non-root, read-only, minimal capabilities",
        "Document findings in a security report",
      ],
      contentJson: {},
    },

    // --- path-python lessons ---

    {
      id: "lesson-python-1",
      pathId: "path-python",
      order: 1,
      title: "Why Python for Data?",
      type: "concept",
      status: "completed",
      xpReward: 50,
      masteryScore: 95,
      objectives: [
        "Understand Python's position in the data science ecosystem",
        "Compare Python to R and Julia for data work",
        "Set up a data science environment with conda or pip",
      ],
      startedAt: daysAgoIso(13),
      completedAt: daysAgoIso(13),
      contentJson: {
        content: `**Python didn't set out to be the language of data science — but it won anyway.**

In the early 2010s, data scientists used R, MATLAB, SAS, or Stata. Python crept in through the side door: it was easy to learn, flexible, and had excellent libraries for numeric computing. NumPy arrived, then Pandas, then scikit-learn, and the ecosystem snowballed. Today, Python is the undisputed default for data work.

**Why Python dominates:**
- **NumPy** — Fast array operations backed by C, the foundation for everything else
- **Pandas** — DataFrames for tabular data (think: a programmable spreadsheet)
- **Matplotlib/Seaborn** — Visualization from simple plots to publication figures
- **scikit-learn** — Machine learning with a consistent API
- **Jupyter** — Interactive notebooks that mix code, output, and prose

\`\`\`bash
# Set up a clean data science environment
python -m venv ds-env
source ds-env/bin/activate   # or ds-env\\Scripts\\activate on Windows

pip install pandas numpy matplotlib seaborn scikit-learn jupyter

# Verify
python -c "import pandas; print(pandas.__version__)"
\`\`\`

**Python vs. R:**
- Python is a general-purpose language — you can build web apps, automations, and ML pipelines in the same codebase
- R has superior statistical primitives and is preferred in academia
- For production data pipelines and ML, Python wins on ecosystem and tooling

\`\`\`python
# A taste of what's coming — load and summarize a dataset
import pandas as pd

df = pd.read_csv("data.csv")
print(df.shape)        # (rows, columns)
print(df.dtypes)       # column types
print(df.describe())   # statistical summary
\`\`\`

Practice: Create a virtual environment, install the data science stack, launch Jupyter Notebook (\`jupyter notebook\`), and create a new notebook. Import pandas and print its version.`,
      },
    },
    {
      id: "lesson-python-2",
      pathId: "path-python",
      order: 2,
      title: "Lists & Dictionaries",
      type: "tutorial",
      status: "completed",
      xpReward: 75,
      masteryScore: 90,
      objectives: [
        "Create and manipulate lists with indexing, slicing, and comprehensions",
        "Use dictionaries for key-value storage and nested data",
        "Understand when to use lists vs. dictionaries vs. tuples vs. sets",
      ],
      startedAt: daysAgoIso(12),
      completedAt: daysAgoIso(12),
      contentJson: {
        content: `**Lists and dictionaries are Python's workhorses — you'll use them in every data pipeline.**

Before Pandas DataFrames, there are lists and dicts. Understanding them deeply makes Pandas intuitive, because DataFrames are built on top of them.

\`\`\`python
# Lists — ordered, mutable sequences
temperatures = [22.1, 19.8, 24.3, 18.5, 21.0]

# Indexing and slicing
print(temperatures[0])       # 22.1 (first element)
print(temperatures[-1])      # 21.0 (last element)
print(temperatures[1:3])     # [19.8, 24.3] (slice)

# Common operations
temperatures.append(23.5)
temperatures.sort()
max_temp = max(temperatures)
avg_temp = sum(temperatures) / len(temperatures)

# List comprehensions — the Pythonic way to transform lists
celsius = [20, 25, 30, 35]
fahrenheit = [(c * 9/5) + 32 for c in celsius]
# [68.0, 77.0, 86.0, 95.0]

hot_days = [c for c in celsius if c > 25]
# [30, 35]
\`\`\`

\`\`\`python
# Dictionaries — key-value stores (like JSON objects)
student = {
    "name": "Alice",
    "age": 24,
    "scores": [88, 92, 95],
    "enrolled": True,
}

# Access
print(student["name"])            # Alice
print(student.get("gpa", 0.0))   # 0.0 (default if missing)

# Iterate
for key, value in student.items():
    print(f"{key}: {value}")

# Dict comprehension
word_lengths = {word: len(word) for word in ["hello", "world", "python"]}
# {"hello": 5, "world": 5, "python": 6}
\`\`\`

**Nested structures — how real data looks:**

\`\`\`python
users = [
    {"id": 1, "name": "Alice", "scores": [90, 85, 92]},
    {"id": 2, "name": "Bob",   "scores": [78, 82, 88]},
]

# Extract all average scores
averages = {
    u["name"]: sum(u["scores"]) / len(u["scores"])
    for u in users
}
# {"Alice": 89.0, "Bob": 82.67}
\`\`\`

Practice: Write a function that takes a list of dicts (each with "name" and "grade" keys) and returns a dict mapping letter grades to student names. Use a list comprehension inside.`,
      },
    },
    {
      id: "lesson-python-3",
      pathId: "path-python",
      order: 3,
      title: "Reading CSV Files",
      type: "tutorial",
      status: "completed",
      xpReward: 75,
      masteryScore: 88,
      objectives: [
        "Load CSV files with pandas.read_csv and inspect the result",
        "Handle missing values, bad rows, and wrong dtypes on load",
        "Filter, sort, and select columns from a DataFrame",
      ],
      startedAt: daysAgoIso(10),
      completedAt: daysAgoIso(10),
      contentJson: {
        content: `**pandas.read_csv is a Swiss Army knife — it handles almost every CSV variant you'll encounter.**

CSVs are the universal data exchange format. Learning to load them efficiently — with proper types, handled nulls, and selected columns — is the first skill every data scientist needs.

\`\`\`python
import pandas as pd

# Basic load
df = pd.read_csv("sales_data.csv")

# Always inspect immediately
print(df.shape)      # (1247, 8) → 1247 rows, 8 columns
print(df.dtypes)     # column names and types
print(df.head(5))    # first 5 rows
print(df.info())     # non-null counts and memory usage
\`\`\`

**Handling common problems on load:**

\`\`\`python
df = pd.read_csv(
    "sales.csv",
    parse_dates=["order_date", "ship_date"],  # parse as datetime
    dtype={"product_id": str},                # keep as string, not int
    na_values=["N/A", "missing", "-"],        # treat these as NaN
    usecols=["order_id", "amount", "region"], # only load these columns
    index_col="order_id",                     # use this column as index
)
\`\`\`

**Filtering and selecting:**

\`\`\`python
# Select columns
amounts = df["amount"]             # Series
subset = df[["amount", "region"]] # DataFrame

# Filter rows
big_orders = df[df["amount"] > 1000]
west_region = df[df["region"] == "West"]

# Combine conditions (use & and |, not and/or)
west_big = df[(df["region"] == "West") & (df["amount"] > 1000)]

# Sort
top10 = df.sort_values("amount", ascending=False).head(10)
\`\`\`

**Handling missing values:**

\`\`\`python
print(df.isnull().sum())              # count NaNs per column
df_clean = df.dropna()                # drop rows with any NaN
df["amount"].fillna(0, inplace=True)  # fill NaNs with 0
df["region"].fillna("Unknown", inplace=True)
\`\`\`

Practice: Download the Titanic dataset (\`pd.read_csv("https://bit.ly/titanic-csv")\`). Find: (1) survival rate by passenger class, (2) average age by sex, (3) how many passengers have missing age values.`,
      },
    },
    {
      id: "lesson-python-4",
      pathId: "path-python",
      order: 4,
      title: "Data Analysis Lab",
      type: "lab",
      status: "completed",
      xpReward: 200,
      masteryScore: 85,
      labTemplateId: "aiml-python-data",
      objectives: [
        "Load and clean a real-world dataset",
        "Answer three analytical questions using pandas operations",
        "Export your findings as a cleaned CSV",
      ],
      startedAt: daysAgoIso(8),
      completedAt: daysAgoIso(8),
      contentJson: { labTemplateId: "aiml-python-data" },
    },
    {
      id: "lesson-python-5",
      pathId: "path-python",
      order: 5,
      title: "Statistics Basics",
      type: "concept",
      status: "in_progress",
      xpReward: 50,
      objectives: [
        "Calculate and interpret mean, median, mode, and standard deviation",
        "Understand distributions and the normal distribution",
        "Identify correlation vs. causation with concrete examples",
      ],
      startedAt: daysAgoIso(2),
      contentJson: {
        content: `**Statistics is the language your data is speaking — learning it lets you actually listen.**

Most data science mistakes aren't coding errors. They're statistical mistakes: confusing correlation with causation, ignoring outliers, drawing conclusions from insufficient samples. A solid grasp of basic statistics prevents 80% of these errors.

**Measures of central tendency:**

\`\`\`python
import numpy as np
import pandas as pd

data = [23, 45, 12, 67, 34, 89, 23, 56, 23, 78]

mean   = np.mean(data)    # 45.0  — average
median = np.median(data)  # 40.0  — middle value (robust to outliers)
mode   = pd.Series(data).mode()[0]  # 23  — most frequent value

print(f"Mean: {mean}, Median: {median}, Mode: {mode}")
\`\`\`

**When mean vs. median matters:** If your data has outliers (e.g., house prices, salaries), the median is more informative than the mean. One billionaire in a neighborhood of $50k earners pushes the mean to $1M+ while the median barely moves.

**Measures of spread:**

\`\`\`python
std_dev  = np.std(data)     # standard deviation — average distance from mean
variance = np.var(data)     # std_dev squared
iqr      = np.percentile(data, 75) - np.percentile(data, 25)  # interquartile range

# The 68-95-99.7 rule for normal distributions:
# ~68% of data falls within 1 std dev of the mean
# ~95% within 2 std devs
# ~99.7% within 3 std devs
\`\`\`

**Correlation — measuring linear relationships:**

\`\`\`python
df = pd.DataFrame({
    "study_hours": [2, 4, 6, 8, 10],
    "exam_score":  [50, 65, 72, 84, 91],
})

correlation = df.corr()  # returns correlation matrix
# study_hours vs exam_score: ~0.997 (very strong positive correlation)
\`\`\`

**Correlation is NOT causation.** Ice cream sales and drowning deaths are highly correlated (both peak in summer). Temperature is the confounding variable. Always ask: what else could explain this pattern?

Practice: Load a dataset of your choice, compute the full descriptive statistics with \`df.describe()\`, identify any columns with outliers (values beyond 3 standard deviations), and calculate the correlation matrix.`,
      },
    },
    {
      id: "lesson-python-6",
      pathId: "path-python",
      order: 6,
      title: "Visualization with Matplotlib",
      type: "tutorial",
      status: "locked",
      xpReward: 75,
      objectives: [
        "Create line, bar, scatter, and histogram plots with matplotlib",
        "Customize plots with titles, labels, colors, and legends",
        "Choose the right chart type for different data relationships",
      ],
      contentJson: {},
    },
  ])
  .run();

log("Lessons inserted.");

// ---------------------------------------------------------------------------
// 5. Daily Activity — 25 of the last 30 days
// ---------------------------------------------------------------------------

// Skip indices (days ago): 4, 9, 14, 20, 27 — simulate breaks
const skipDays = new Set([4, 9, 14, 20, 27]);

// Deterministic pseudo-random values keyed by day offset
function pseudoRandInt(seed: number, min: number, max: number): number {
  // Simple LCG for determinism
  const h = ((seed * 1664525 + 1013904223) >>> 0) % 1000;
  return min + Math.round((h / 999) * (max - min));
}

const activityRows = [];
for (let i = 0; i < 30; i++) {
  if (skipDays.has(i)) continue;
  activityRows.push({
    date: daysAgo(i),
    xpEarned: pseudoRandInt(i * 7, 50, 350),
    lessonsCompleted: pseudoRandInt(i * 13, 0, 3),
    labsCompleted: pseudoRandInt(i * 17, 0, 1),
    minutesActive: pseudoRandInt(i * 11, 15, 120),
  });
}

db.insert(dailyActivity).values(activityRows).run();

log(`Daily activity inserted (${activityRows.length} days).`);

// ---------------------------------------------------------------------------
// 6. Achievements
// ---------------------------------------------------------------------------

const ACHIEVEMENT_DATA = [
  {
    id: "first_lesson",
    type: "milestone",
    title: "First Steps",
    description: "Complete your first lesson",
    icon: "sprout",
    rarity: "common",
    earnedAt: daysAgoIso(24),
  },
  {
    id: "first_lab",
    type: "milestone",
    title: "Hands On",
    description: "Complete your first lab",
    icon: "terminal",
    rarity: "common",
    earnedAt: daysAgoIso(21),
  },
  {
    id: "first_quiz",
    type: "milestone",
    title: "Pop Quiz!",
    description: "Pass your first quiz",
    icon: "brain",
    rarity: "common",
    earnedAt: daysAgoIso(17),
  },
  {
    id: "first_note",
    type: "milestone",
    title: "Dear Diary",
    description: "Create your first note",
    icon: "pencil",
    rarity: "common",
    earnedAt: daysAgoIso(20),
  },
  {
    id: "streak_3",
    type: "streak",
    title: "Getting Warmed Up",
    description: "Maintain a 3-day streak",
    icon: "flame",
    rarity: "common",
    earnedAt: daysAgoIso(22),
  },
  {
    id: "streak_7",
    type: "streak",
    title: "Weekly Warrior",
    description: "Maintain a 7-day streak",
    icon: "flame",
    rarity: "rare",
    earnedAt: daysAgoIso(18),
  },
  {
    id: "level_5",
    type: "level",
    title: "Sprout",
    description: "Reach level 5",
    icon: "seedling",
    rarity: "common",
    earnedAt: daysAgoIso(15),
  },
  {
    id: "perfect_quiz",
    type: "mastery",
    title: "Perfectionist",
    description: "Score 100% on a quiz",
    icon: "star",
    rarity: "rare",
    earnedAt: daysAgoIso(12),
  },
] as const;

db.insert(achievements).values(ACHIEVEMENT_DATA.map((a) => ({ ...a }))).run();

log("Achievements inserted.");

// ---------------------------------------------------------------------------
// 7. Agent Activity — 20 entries across last 7 days
// ---------------------------------------------------------------------------

const agentActivityRows = [
  // ATLAS — curriculum generation
  { agent: "atlas", action: "generate_curriculum", details: JSON.stringify({ pathId: "path-rust", title: "Rust Programming Fundamentals", lessonCount: 10 }), createdAt: daysAgoIso(25) },
  { agent: "atlas", action: "generate_curriculum", details: JSON.stringify({ pathId: "path-docker", title: "Docker & Container Security", lessonCount: 8 }), createdAt: daysAgoIso(20) },
  { agent: "atlas", action: "generate_curriculum", details: JSON.stringify({ pathId: "path-python", title: "Python for Data Science", lessonCount: 6 }), createdAt: daysAgoIso(14) },

  // SOCRATES — tutoring sessions
  { agent: "socrates", action: "teach", details: JSON.stringify({ lessonId: "lesson-rust-1", topic: "Rust introduction and safety guarantees", messageCount: 6 }), createdAt: daysAgoIso(24) },
  { agent: "socrates", action: "teach", details: JSON.stringify({ lessonId: "lesson-rust-2", topic: "Variables and mutability", messageCount: 4 }), createdAt: daysAgoIso(23) },
  { agent: "socrates", action: "teach", details: JSON.stringify({ lessonId: "lesson-rust-5", topic: "Ownership and borrowing", messageCount: 8 }), createdAt: daysAgoIso(19) },
  { agent: "socrates", action: "chat", details: JSON.stringify({ lessonId: "lesson-rust-7", topic: "Struct methods and impl blocks", messageCount: 5 }), createdAt: daysAgoIso(1) },
  { agent: "socrates", action: "teach", details: JSON.stringify({ lessonId: "lesson-docker-1", topic: "Container isolation fundamentals", messageCount: 6 }), createdAt: daysAgoIso(19) },
  { agent: "socrates", action: "teach", details: JSON.stringify({ lessonId: "lesson-python-1", topic: "Python data science ecosystem", messageCount: 4 }), createdAt: daysAgoIso(13) },
  { agent: "socrates", action: "chat", details: JSON.stringify({ lessonId: "lesson-python-5", topic: "Understanding statistical outliers", messageCount: 5 }), createdAt: daysAgoIso(2) },

  // MINERVA — quizzes and assessment
  { agent: "minerva", action: "quiz", details: JSON.stringify({ lessonId: "lesson-rust-6", score: 80, questions: 10, passed: 8 }), createdAt: daysAgoIso(17) },
  { agent: "minerva", action: "assess", details: JSON.stringify({ lessonId: "lesson-rust-5", masteryScore: 78, weakAreas: ["mutable references", "lifetime basics"] }), createdAt: daysAgoIso(19) },
  { agent: "minerva", action: "quiz", details: JSON.stringify({ lessonId: "lesson-docker-5", score: 100, questions: 8, passed: 8 }), createdAt: daysAgoIso(12) },
  { agent: "minerva", action: "quiz", details: JSON.stringify({ lessonId: "lesson-docker-6", score: null, status: "in_progress", questionsAnswered: 3 }), createdAt: daysAgoIso(1) },
  { agent: "minerva", action: "assess", details: JSON.stringify({ lessonId: "lesson-python-3", masteryScore: 88, weakAreas: ["multi-index", "pivot tables"] }), createdAt: daysAgoIso(10) },

  // LEONARDO — visualization
  { agent: "leonardo", action: "visualize", details: JSON.stringify({ type: "concept_map", topic: "Rust ownership model", noteId: "note-rust-ownership" }), createdAt: daysAgoIso(18) },
  { agent: "leonardo", action: "visualize", details: JSON.stringify({ type: "diagram", topic: "Docker container lifecycle", noteId: "note-docker-lifecycle" }), createdAt: daysAgoIso(15) },
  { agent: "leonardo", action: "visualize", details: JSON.stringify({ type: "flowchart", topic: "Borrow checker decision tree", noteId: "note-rust-borrowing" }), createdAt: daysAgoIso(16) },
  { agent: "leonardo", action: "visualize", details: JSON.stringify({ type: "diagram", topic: "Python data science stack", noteId: "note-python-ecosystem" }), createdAt: daysAgoIso(11) },
  { agent: "leonardo", action: "visualize", details: JSON.stringify({ type: "concept_map", topic: "Container security layers", noteId: "note-docker-security" }), createdAt: daysAgoIso(13) },
];

db.insert(agentActivity).values(agentActivityRows).run();

log("Agent activity inserted.");

// ---------------------------------------------------------------------------
// 8. Tutor Messages — natural SOCRATES conversations
// ---------------------------------------------------------------------------

const tutorMessageRows = [
  // lesson-rust-1 — intro conversation
  { lessonId: "lesson-rust-1", role: "user", content: "I'm new to Rust. I've heard it's hard. Where do I even start?", createdAt: daysAgoIso(24) },
  { lessonId: "lesson-rust-1", role: "assistant", content: "Welcome! Think of Rust like a very careful librarian who refuses to let you borrow a book that someone else has already checked out — and also won't let you keep a book past its due date. That 'strictness' is the borrow checker, and once you stop fighting it, it becomes your best debugging tool.\n\nStart with the basics: install Rust via rustup, run `cargo new hello`, and get your first `Hello, world!` compiling. What's your background — have you used C, Python, or something else before?", createdAt: daysAgoIso(24) },
  { lessonId: "lesson-rust-1", role: "user", content: "I know Python pretty well. I've done a bit of C but not much.", createdAt: daysAgoIso(24) },
  { lessonId: "lesson-rust-1", role: "assistant", content: "Perfect background! From Python you know: variables, loops, functions, and how to think algorithmically. From C you have a sense that memory matters.\n\nHere's the key mental shift: in Python, the interpreter manages memory for you behind the scenes. In C, you manage it yourself (and frequently make mistakes). In Rust, the *compiler* manages it — at compile time, before your program ever runs.\n\nThis means Rust programs are as fast as C but as safe as Python-managed memory. You get the best of both worlds. Try this: create a `String` in Rust, assign it to another variable, and try to use the original. What error do you get?", createdAt: daysAgoIso(24) },
  { lessonId: "lesson-rust-1", role: "user", content: "I got 'value borrowed here after move'. What does that mean?", createdAt: daysAgoIso(24) },
  { lessonId: "lesson-rust-1", role: "assistant", content: "That's the ownership system in action — great that you hit it early!\n\nWhen you write `let s2 = s1;` in Rust, the value *moves* from s1 to s2. s1 no longer exists. This prevents two variables from thinking they own the same memory, which would cause a double-free bug (a classic C vulnerability).\n\nThe fix is either:\n1. **Clone**: `let s2 = s1.clone();` — makes a deep copy, s1 still valid but uses more memory\n2. **Borrow**: `let s2 = &s1;` — s2 borrows a reference, s1 keeps ownership\n\nFor now, use clone to make things work. We'll get to borrowing properly in lesson 5. How does that feel — does the 'ownership' concept click?", createdAt: daysAgoIso(24) },
  { lessonId: "lesson-rust-1", role: "user", content: "Yeah that makes sense! It's like Python objects but you can only have one owner. Got it.", createdAt: daysAgoIso(24) },
  { lessonId: "lesson-rust-1", role: "assistant", content: "Exactly right — and that's actually a really clean mental model. Python objects have reference counting under the hood (multiple variables can point to the same object), but Rust's ownership says: exactly one owner, full stop.\n\nYou're ready to move on. One tip: when the compiler gives you an error about ownership, *read the error message carefully*. Rust's error messages are famously helpful — they often tell you exactly what to fix and why. They're more like pair programming advice than error messages.", createdAt: daysAgoIso(24) },

  // lesson-rust-7 — structs conversation (in progress)
  { lessonId: "lesson-rust-7", role: "user", content: "I'm confused about when to use a struct method vs. an associated function. They both go in impl, right?", createdAt: daysAgoIso(1) },
  { lessonId: "lesson-rust-7", role: "assistant", content: "Great question — the rule is simple: does it operate on a specific instance?\n\n- **Method** (`&self` / `&mut self` / `self`): operates on an instance. Like Python's `self.` methods.\n- **Associated function** (no `self`): doesn't need an instance. Like Python's `@staticmethod`.\n\n```rust\nimpl Rectangle {\n    fn new(w: f64, h: f64) -> Rectangle { ... }  // associated function\n    fn area(&self) -> f64 { self.width * self.height }  // method\n}\n\n// Call them differently:\nlet r = Rectangle::new(10.0, 5.0);  // :: syntax for associated functions\nlet a = r.area();                   // . syntax for methods\n```\n\n`Rectangle::new` is the classic pattern — a constructor that doesn't need an existing instance to create a new one. Does that distinction make sense?", createdAt: daysAgoIso(1) },
  { lessonId: "lesson-rust-7", role: "user", content: "Yes! So new() is just a convention? It's not a keyword?", createdAt: daysAgoIso(1) },
  { lessonId: "lesson-rust-7", role: "assistant", content: "Exactly — `new` is just a naming convention in Rust, not a keyword. You could call it `create`, `build`, or `make_rect` if you wanted.\n\nThe Rust community has strong conventions though:\n- `Type::new(...)` — the primary constructor\n- `Type::with_capacity(n)`, `Type::from(value)` — alternate constructors\n- `Type::default()` — the zero/empty state (often derived with `#[derive(Default)]`)\n\nRust doesn't have class constructors baked into the language. A `new` associated function is just a function that returns `Self`. You'll see it everywhere in the standard library: `Vec::new()`, `String::new()`, `HashMap::new()`. That consistency makes Rust code very predictable to read.", createdAt: daysAgoIso(1) },

  // lesson-docker-1 — container fundamentals
  { lessonId: "lesson-docker-1", role: "user", content: "What's the actual difference between a Docker container and a VM? They both feel like 'isolated environments' to me.", createdAt: daysAgoIso(19) },
  { lessonId: "lesson-docker-1", role: "assistant", content: "Great instinct to question that — they do feel similar but are architecturally very different.\n\nThe key difference: **a VM virtualizes hardware, a container virtualizes a process.**\n\n```\nVM stack:                    Container stack:\n  Your app                     Your app\n  Guest OS (Ubuntu, etc.)      Container runtime (thin!)\n  Hypervisor (VMware/VBox)     Host OS kernel (shared!)\n  Physical hardware            Physical hardware\n```\n\nA VM boots an entire operating system — kernel, init system, daemons, everything. That's why VMs take minutes to start and need gigabytes of RAM.\n\nA container is just a process running on the *host* kernel, isolated using Linux namespaces (so it can't see other processes) and cgroups (so it can't use all the CPU). It starts in milliseconds because there's no OS to boot.\n\nRun this and see for yourself: `docker run -it ubuntu bash` — then run `ps aux`. You'll only see bash and ps. But on your host, `ps aux | grep bash` will show the exact same bash process. No illusion there — just isolation.", createdAt: daysAgoIso(19) },
  { lessonId: "lesson-docker-1", role: "user", content: "Wait, so containers aren't as isolated as VMs? Is that a security problem?", createdAt: daysAgoIso(19) },
  { lessonId: "lesson-docker-1", role: "assistant", content: "Sharp observation — yes, containers are less isolated than VMs, and yes, that matters for security.\n\nWith a VM, an attacker would need to exploit the hypervisor to escape to the host. With containers, they need to exploit a kernel vulnerability (since the kernel is shared). Container breakout vulnerabilities do exist (e.g., runc CVE-2019-5736).\n\nThis is why container security hardening matters so much — which is exactly what the later lessons in this path cover. The mitigations include:\n- Running as non-root inside the container\n- Dropping Linux capabilities you don't need\n- Using seccomp profiles to restrict system calls\n- Using gVisor or Kata Containers if you need VM-level isolation with container convenience\n\nFor most workloads, properly hardened containers are sufficiently isolated. For high-security requirements (multi-tenant SaaS, untrusted code execution), you'd add more layers. What use case are you building for?", createdAt: daysAgoIso(19) },
  { lessonId: "lesson-docker-1", role: "user", content: "Just learning for now. This path makes much more sense now, thanks!", createdAt: daysAgoIso(19) },
  { lessonId: "lesson-docker-1", role: "assistant", content: "You're in a great position — understanding the *why* behind container security means the techniques in the later labs will click immediately instead of feeling like arbitrary rules.\n\nThe security lessons build directly on what you just learned: because containers share the host kernel, every privilege inside a container is a potential host-level privilege. So we systematically strip away everything the app doesn't need.\n\nWhen you get to the File Permissions Lab, you'll audit a real container and find exactly those kinds of misconfigurations. Good luck — you've got a solid foundation!", createdAt: daysAgoIso(19) },
];

db.insert(tutorMessages).values(tutorMessageRows).run();

log("Tutor messages inserted.");

// ---------------------------------------------------------------------------
// 9. Notes
// ---------------------------------------------------------------------------

db.insert(notes)
  .values([
    {
      id: "note-rust-ownership",
      pathId: "path-rust",
      lessonId: "lesson-rust-5",
      title: "Ownership Mental Model",
      type: "note",
      domain: "cs",
      tags: ["rust", "ownership", "memory"],
      skills: ["memory-management", "rust-basics"],
      confidence: 75,
      content: `# Ownership Mental Model

## The Core Rule
Every value has exactly one owner. When the owner goes out of scope, the value is dropped.

## Move vs. Copy
- **Copy types** (i32, bool, f64, char, tuples of Copy types): assignment copies the value. Both variables are valid.
- **Move types** (String, Vec, Box): assignment transfers ownership. Original is invalid.

## The Borrow Checker Rules
1. At any given time, you can have EITHER:
   - One mutable reference (\`&mut T\`)
   - Any number of immutable references (\`&T\`)
2. References must always be valid (no dangling pointers)

## Mnemonic
Think of a library book:
- **Ownership** = you checked out the book, you're responsible for returning it
- **Immutable borrow** = someone else can read it while you still have it
- **Mutable borrow** = you lend the book to someone exclusively — you can't also lend it to others

## Common Patterns
\`\`\`rust
// Pass by reference when you don't need ownership
fn process(s: &str) { ... }

// Return owned value when you create something new
fn create() -> String { ... }

// Clone only when you truly need two independent copies
let copy = original.clone();
\`\`\``,
      vaultSynced: false,
      createdAt: daysAgoIso(18),
      updatedAt: daysAgoIso(18),
    },
    {
      id: "note-rust-structs",
      pathId: "path-rust",
      lessonId: "lesson-rust-7",
      title: "Structs & impl Cheatsheet",
      type: "note",
      domain: "cs",
      tags: ["rust", "structs", "enums", "methods"],
      skills: ["rust-structs", "oop-patterns"],
      confidence: 60,
      content: `# Structs & impl Cheatsheet

## Struct Definition
\`\`\`rust
struct Point {
    x: f64,
    y: f64,
}
\`\`\`

## impl Block — Two Kinds of Functions
\`\`\`rust
impl Point {
    // Associated function (no self) — called with ::
    fn origin() -> Point {
        Point { x: 0.0, y: 0.0 }
    }

    // Method (takes &self) — called with .
    fn distance_from_origin(&self) -> f64 {
        (self.x.powi(2) + self.y.powi(2)).sqrt()
    }

    // Mutable method
    fn translate(&mut self, dx: f64, dy: f64) {
        self.x += dx;
        self.y += dy;
    }
}
\`\`\`

## Enums with Data
\`\`\`rust
enum Message {
    Quit,                       // no data
    Move { x: i32, y: i32 },   // named fields
    Write(String),              // single value
    Color(u8, u8, u8),          // tuple-style
}
\`\`\`

## Derived Traits (auto-implement common behaviour)
\`\`\`rust
#[derive(Debug, Clone, PartialEq)]
struct Config {
    timeout: u64,
    retries: u32,
}
\`\`\``,
      vaultSynced: false,
      createdAt: daysAgoIso(1),
      updatedAt: daysAgoIso(1),
    },
    {
      id: "note-docker-lifecycle",
      pathId: "path-docker",
      lessonId: "lesson-docker-2",
      title: "Docker Container Lifecycle",
      type: "diagram",
      domain: "security",
      tags: ["docker", "containers", "lifecycle"],
      skills: ["docker-basics", "container-management"],
      confidence: 85,
      content: `# Docker Container Lifecycle

## States
\`\`\`
[Image] ──docker run──> [Running] ──docker stop──> [Stopped]
                             ^                           |
                             └────docker start───────────┘
                                                        |
                                              docker rm ▼
                                                   [Deleted]
\`\`\`

## Key Commands Reference
| Action | Command |
|--------|---------|
| Create + start | \`docker run -d image\` |
| Stop gracefully | \`docker stop container\` |
| Force stop | \`docker kill container\` |
| Start stopped | \`docker start container\` |
| Delete stopped | \`docker rm container\` |
| Stop + delete | \`docker rm -f container\` |
| Get shell | \`docker exec -it container bash\` |
| View logs | \`docker logs -f container\` |

## Image vs. Container
- **Image**: Read-only template. Like a class definition.
- **Container**: Running instance of an image. Like an object instance.
- One image can spawn many containers simultaneously.

## Data Persistence
Containers are ephemeral by default — data written inside is lost on \`rm\`.
Use **volumes** for persistent data: \`docker run -v myvolume:/data image\``,
      vaultSynced: false,
      createdAt: daysAgoIso(16),
      updatedAt: daysAgoIso(15),
    },
    {
      id: "note-docker-security",
      pathId: "path-docker",
      lessonId: "lesson-docker-4",
      title: "Container Security Hardening Checklist",
      type: "note",
      domain: "security",
      tags: ["docker", "security", "hardening", "checklist"],
      skills: ["container-security", "file-permissions", "linux-security"],
      confidence: 90,
      content: `# Container Security Hardening Checklist

## Dockerfile
- [ ] Use official or verified base image
- [ ] Use specific version tag (not :latest)
- [ ] Run as non-root: \`USER appuser\`
- [ ] Use multi-stage builds to exclude build tools from final image
- [ ] Scan with \`docker scout cves image:tag\`

## docker run flags
\`\`\`bash
docker run \
  --read-only \                    # root filesystem is read-only
  --tmpfs /tmp \                   # /tmp in RAM, writable
  --cap-drop ALL \                 # drop all Linux capabilities
  --cap-add NET_BIND_SERVICE \     # add back only what's needed
  --security-opt no-new-privileges \ # prevent privilege escalation
  --memory 512m \                  # memory limit
  --cpus 0.5 \                     # CPU limit
  --pids-limit 100 \               # process limit
  --network custom-net \           # isolated network
  myapp:latest
\`\`\`

## What Each Flag Does
- \`--read-only\`: Prevents writing malware or exfiltrating data to disk
- \`--cap-drop ALL\`: Root inside container loses most host privileges
- \`--no-new-privileges\`: Blocks setuid binaries from escalating
- \`--pids-limit\`: Prevents fork bombs

## File Permission Audit
\`\`\`bash
# Find setuid/setgid binaries (potential escalation vectors)
find / -perm /6000 -type f 2>/dev/null

# Find world-writable directories
find / -perm -o+w -type d 2>/dev/null

# Check running user
id
whoami
\`\`\``,
      vaultSynced: false,
      createdAt: daysAgoIso(13),
      updatedAt: daysAgoIso(12),
    },
    {
      id: "note-python-ecosystem",
      pathId: "path-python",
      lessonId: "lesson-python-1",
      title: "Python Data Science Ecosystem",
      type: "note",
      domain: "ai-ml",
      tags: ["python", "pandas", "numpy", "ecosystem"],
      skills: ["python-basics", "data-analysis"],
      confidence: 80,
      content: `# Python Data Science Ecosystem

## The Stack
\`\`\`
numpy        — fast array math (C under the hood)
   └── pandas      — DataFrames for tabular data
   └── scipy       — scientific algorithms (stats, optimization)
   └── scikit-learn — machine learning
matplotlib   — 2D plotting (low-level)
   └── seaborn     — statistical plots (higher-level)
jupyter      — interactive notebooks
\`\`\`

## When to Use What
| Tool | Use When |
|------|----------|
| numpy | Pure numeric computation, arrays |
| pandas | Tabular data, CSVs, time series |
| matplotlib | Custom plots, publication figures |
| seaborn | Quick statistical visualizations |
| scikit-learn | Classification, regression, clustering |

## Essential pandas Operations
\`\`\`python
# Load
df = pd.read_csv("file.csv", parse_dates=["date"])

# Inspect
df.head(), df.tail(), df.info(), df.describe()

# Select
df["col"]           # Series
df[["a", "b"]]      # DataFrame
df.loc[0:5, "col"]  # label-based
df.iloc[0:5, 0]     # position-based

# Filter
df[df["amount"] > 100]
df.query("amount > 100 and region == 'West'")

# Aggregate
df.groupby("region")["amount"].mean()
df.pivot_table(values="amount", index="region", columns="year")
\`\`\``,
      vaultSynced: false,
      createdAt: daysAgoIso(11),
      updatedAt: daysAgoIso(11),
    },
    {
      id: "note-python-stats",
      pathId: "path-python",
      lessonId: "lesson-python-5",
      title: "Statistics Quick Reference",
      type: "note",
      domain: "ai-ml",
      tags: ["python", "statistics", "numpy", "data-science"],
      skills: ["statistics", "data-analysis"],
      confidence: 55,
      content: `# Statistics Quick Reference

## Central Tendency
\`\`\`python
import numpy as np

mean   = np.mean(data)         # sensitive to outliers
median = np.median(data)       # robust to outliers — use for skewed data
mode   = scipy.stats.mode(data).mode[0]
\`\`\`

## Spread
\`\`\`python
std  = np.std(data)            # average distance from mean
var  = np.var(data)            # std squared
iqr  = np.percentile(data, 75) - np.percentile(data, 25)
rng  = np.max(data) - np.min(data)
\`\`\`

## The 68-95-99.7 Rule (Normal Distribution)
- 68% of data: within ±1 std dev
- 95% of data: within ±2 std devs
- 99.7% of data: within ±3 std devs

Outliers: values beyond 3 std devs from mean.

## Correlation
\`\`\`python
df.corr()                  # Pearson correlation matrix
df["a"].corr(df["b"])      # single pair
\`\`\`
- 1.0: perfect positive correlation
- 0.0: no linear relationship
- -1.0: perfect negative correlation

## IMPORTANT: Correlation ≠ Causation
Always ask: could a third variable (confounder) explain both?
Example: ice cream sales ↑ drowning deaths ↑ → confounded by summer heat`,
      vaultSynced: false,
      createdAt: daysAgoIso(2),
      updatedAt: daysAgoIso(2),
    },
  ])
  .run();

log("Notes inserted.");

// ---------------------------------------------------------------------------
// 10. Garden Plants
// ---------------------------------------------------------------------------

db.insert(gardenPlants)
  .values([
    {
      id: "plant-rust",
      pathId: "path-rust",
      domain: "cs",
      species: "sunflower",
      growthStage: 62,
      stemHeight: 62,
      leafCount: 8,
      flowerCount: 2,
      vibrancy: 85,
      positionX: 60,
      positionY: 80,
      lastWatered: daysAgoIso(0),
      updatedAt: daysAgoIso(0),
    },
    {
      id: "plant-docker",
      pathId: "path-docker",
      domain: "security",
      species: "rose",
      growthStage: 55,
      stemHeight: 55,
      leafCount: 6,
      flowerCount: 1,
      vibrancy: 78,
      positionX: 180,
      positionY: 80,
      lastWatered: daysAgoIso(1),
      updatedAt: daysAgoIso(1),
    },
    {
      id: "plant-python",
      pathId: "path-python",
      domain: "ai-ml",
      species: "cherry-blossom",
      growthStage: 70,
      stemHeight: 70,
      leafCount: 10,
      flowerCount: 3,
      vibrancy: 90,
      positionX: 300,
      positionY: 80,
      lastWatered: daysAgoIso(0),
      updatedAt: daysAgoIso(0),
    },
  ])
  .run();

log("Garden plants inserted.");

// ---------------------------------------------------------------------------
// 9. Review Items
// ---------------------------------------------------------------------------

const reviewCount = seedReviews(TODAY);
log(`Review items inserted: ${reviewCount} cards.`);

// ---------------------------------------------------------------------------
// 10. Notifications
// ---------------------------------------------------------------------------

db.insert(notifications)
  .values([
    {
      type: "achievement",
      title: "Achievement Unlocked",
      message: "You earned First Seed (common)",
      icon: "trophy",
      href: "/achievements",
      read: false,
      createdAt: daysAgoIso(0),
    },
    {
      type: "level_up",
      title: "Level Up!",
      message: "You reached Level 7 — Sprout!",
      icon: "trending-up",
      href: "/progress",
      read: false,
      createdAt: daysAgoIso(1),
    },
    {
      type: "streak",
      title: "Streak Milestone",
      message: "You've maintained a 7-day learning streak — keep it up!",
      icon: "flame",
      href: "/progress",
      read: false,
      createdAt: daysAgoIso(3),
    },
    {
      type: "quest",
      title: "Quest Bonus Claimed",
      message: "You claimed 50 bonus XP for completing all daily quests!",
      icon: "star",
      href: "/progress",
      read: true,
      createdAt: daysAgoIso(5),
    },
    {
      type: "review",
      title: "Reviews Due",
      message: "12 review cards are waiting for you",
      icon: "rotate-ccw",
      href: "/review",
      read: true,
      createdAt: daysAgoIso(7),
    },
    {
      type: "achievement",
      title: "Achievement Unlocked",
      message: "You earned Study Streak (rare)",
      icon: "trophy",
      href: "/achievements",
      read: true,
      createdAt: daysAgoIso(10),
    },
  ])
  .run();

log("Notifications inserted: 6 sample entries.");

// ---------------------------------------------------------------------------
// 13. Grokpedia articles, sources, and backlinks
// ---------------------------------------------------------------------------

log("Seeding Grokpedia articles...");

// Insert articles (without sourceCount — will be set by createSources)
db.insert(grokpediaArticles)
  .values(
    MOCK_ARTICLES.map((a) => ({
      id: a.id,
      slug: a.slug,
      title: a.title,
      summary: a.summary,
      content: a.content,
      domain: a.domain,
      tags: a.tags,
      status: a.status,
      confidence: a.confidence,
      sourceCount: 0,
      viewCount: 0,
      generatedBy: a.generatedBy,
      createdAt: a.createdAt,
      updatedAt: a.updatedAt,
    })),
  )
  .run();

log(`  - ${MOCK_ARTICLES.length} articles inserted.`);

// Insert sources and update sourceCount per article
const sourcesByArticle = new Map<string, typeof MOCK_SOURCES>();
for (const src of MOCK_SOURCES) {
  if (!sourcesByArticle.has(src.articleId)) {
    sourcesByArticle.set(src.articleId, []);
  }
  sourcesByArticle.get(src.articleId)!.push(src);
}

for (const [articleId, sources] of sourcesByArticle) {
  db.insert(grokpediaSources)
    .values(sources.map((s) => ({ ...s })))
    .run();

  db.update(grokpediaArticles)
    .set({ sourceCount: sources.length })
    .where(eq(grokpediaArticles.id, articleId))
    .run();
}

log(`  - ${MOCK_SOURCES.length} sources inserted.`);

// Rebuild FTS index to cover the bulk-inserted articles
rebuildFTSIndex();
log("  - FTS index rebuilt.");

// Detect and create backlinks from [[wikilinks]] in article content
let backlinkCount = 0;
for (const article of MOCK_ARTICLES) {
  detectAndCreateBacklinks(article.id, article.content);
}

const bl = db
  .select({ count: grokpediaBacklinks.id })
  .from(grokpediaBacklinks)
  .all();
backlinkCount = bl.length;
log(`  - ${backlinkCount} backlinks detected and created.`);

// ---------------------------------------------------------------------------
// Done
// ---------------------------------------------------------------------------

log("Seed complete. Summary:");
log("  - 1 progress row (upserted)");
log("  - 3 learning paths");
log("  - 24 lessons with real content");
log(`  - ${activityRows.length} days of activity`);
log("  - 8 achievements");
log("  - 20 agent activity entries");
log(`  - ${tutorMessageRows.length} tutor messages across 3 lessons`);
log("  - 6 notes");
log("  - 3 garden plants");
log(`  - ${reviewCount} review items`);
log("  - 6 notifications");
log(`  - ${MOCK_ARTICLES.length} Grokpedia articles`);
log(`  - ${MOCK_SOURCES.length} Grokpedia sources`);
log(`  - ${backlinkCount} Grokpedia backlinks`);
