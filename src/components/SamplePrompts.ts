import { SamplePrompt } from "../types";

export const SAMPLE_PROMPTS: SamplePrompt[] = [
  {
    id: "pet_email_1",
    type: "email",
    title: "Email: Picnic with Friend",
    promptText: `You have received this email from your English friend, Alice:
---
From: Alice
Subject: Next Saturday!

I'm so excited about our picnic next Saturday! Where shall we go for the picnic? What food should we bring? Also, we need some games to play - what do you suggest?
---
Write an email to Alice answering all her questions. Write about 100 words.`,
    wordCountTarget: "approx. 100 words"
  },
  {
    id: "pet_email_2",
    type: "email",
    title: "Email: Joining a Sports Club",
    promptText: `You have received this email from your English teacher, Mr. Harrison:
---
From: Mr. Harrison
Subject: New School Sports Clubs

As you know, we are starting some new sports clubs next term. Which sport would you prefer to play, and why? How many times a week would you like to practice? Do you think we should invite a coach?
---
Write an email to Mr. Harrison answering all his questions. Write about 100 words.`,
    wordCountTarget: "approx. 100 words"
  },
  {
    id: "pet_article_1",
    type: "article",
    title: "Article: My Favorite Hobby",
    promptText: `You see this announcement in an international English magazine for teenagers:
---
ARTICLES WANTED!
My Favorite Hobby!
What is your favorite hobby and why do you like it? How did you start doing it? Do you think hobbies are important for young people?
---
Write an article answering these questions. Write about 100 words.`,
    wordCountTarget: "approx. 100 words"
  },
  {
    id: "pet_article_2",
    type: "article",
    title: "Article: Traveling in the Future",
    promptText: `You see this announcement on an educational English website:
---
Articles Wanted: The Future of Travel!
How will people travel in 50 years' time? Will we still use cars and planes, or something else? What are the benefits and drawbacks of these new transport methods?
---
Write an article answering these questions. Write about 100 words.`,
    wordCountTarget: "approx. 100 words"
  },
  {
    id: "pet_story_1",
    type: "story",
    title: "Story: The Broken Key",
    promptText: `Your English teacher has asked you to write a story.
Your story must begin with this sentence:
---
"As soon as Jo turned the key, he knew something was wrong."
---
Write your story in about 100 words.`,
    wordCountTarget: "approx. 100 words"
  },
  {
    id: "pet_story_2",
    type: "story",
    title: "Story: An Unexpected Phone Call",
    promptText: `Your English teacher has asked you to write a story.
Your story must begin with this sentence:
---
"The phone rang, and when I answered, a voice said: 'I have some amazing news for you!'"
---
Write your story in about 100 words.`,
    wordCountTarget: "approx. 100 words"
  }
];
