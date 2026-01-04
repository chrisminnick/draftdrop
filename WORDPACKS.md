# Custom Word Packs

Custom word packs allow you to customize the vocabulary that appears in the Falling Words game. You can select from pre-installed genre-specific packs or upload your own.

## Pre-Installed Word Packs

DraftDrop includes the following pre-installed word packs:

- **Fantasy**: Medieval fantasy worlds with magic and adventure
- **Science Fiction**: Futuristic technology and space exploration
- **Mystery/Detective**: Crime, investigation, and suspense
- **Horror**: Dark, terrifying, and supernatural themes
- **Romance**: Love, relationships, and emotions
- **Western**: Cowboys, frontier life, and the Wild West

## Creating Custom Word Packs

You can create your own word pack by creating a JSON file with the following structure:

```json
{
  "id": "unique-id",
  "name": "Display Name",
  "description": "Brief description of your word pack",
  "words": {
    "nouns": ["word1", "word2", "word3"],
    "verbs": ["word1", "word2", "word3"],
    "adjectives": ["word1", "word2", "word3"],
    "adverbs": ["word1", "word2", "word3"]
  }
}
```

### Word Pack Structure

- **id**: A unique identifier for your word pack (use lowercase with hyphens)
- **name**: The display name shown in the UI
- **description**: A brief description of what words this pack contains
- **words**: An object containing arrays of words by part of speech
  - **nouns**: Optional array of noun words
  - **verbs**: Optional array of verb words
  - **adjectives**: Optional array of adjective words
  - **adverbs**: Optional array of adverb words

All word categories are optional - include only the ones you want to add.

### Example Word Pack

See `example-wordpack.json` for a complete example.

## How Word Packs Work

1. **Distribution**: Words from custom packs are merged with the default word pack and follow the same natural language distribution (19% nouns, 15% verbs, etc.)

2. **Common Words**: The 100 most common English words always appear as "special words" (muted gray color) regardless of selected word packs

3. **Multiple Packs**: You can select multiple word packs, and all their words will be combined

4. **Character & Location Names**: These always appear as special words in addition to your selected word packs

## Uploading Word Packs

1. Create a JSON file following the structure above
2. In the New Project screen or Project Settings, click "Upload Custom Pack"
3. Select your JSON file
4. The pack will be saved and automatically selected for your project
5. Custom packs are stored locally and available for all your projects

## Tips

- **Quality over quantity**: Focus on words that fit your theme rather than adding hundreds of words
- **Consistency**: Make sure words fit your genre and setting
- **Part of speech**: Try to include words for multiple parts of speech for better sentence variety
- **Test it out**: Try playing a game after uploading to see how your words work in practice
