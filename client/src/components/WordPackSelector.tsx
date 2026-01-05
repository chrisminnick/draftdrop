import React, { useState, useEffect, useRef } from 'react';
import {
  PRE_INSTALLED_WORD_PACKS,
  type CustomWordPack,
} from '../customWordPacks';
import { db } from '../db';
import { id } from '../utils/id';
import { useTheme } from '../contexts/ThemeContext';

type WordPackSelectorProps = {
  selectedPacks: string[];
  onChange: (packIds: string[]) => void;
};

export function WordPackSelector({
  selectedPacks,
  onChange,
}: WordPackSelectorProps) {
  const { theme } = useTheme();
  const [customPacks, setCustomPacks] = useState<CustomWordPack[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadCustomPacks();
  }, []);

  const loadCustomPacks = async () => {
    const packs = await db.customWordPacks.toArray();
    setCustomPacks(packs.filter((p) => !p.isPreInstalled));
  };

  const handleTogglePack = (packId: string) => {
    if (selectedPacks.includes(packId)) {
      onChange(selectedPacks.filter((id) => id !== packId));
    } else {
      onChange([...selectedPacks, packId]);
    }
  };

  const handleUploadPack = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const packData = JSON.parse(text);

      // Validate the word pack structure
      if (!packData.name || !packData.words) {
        alert('Invalid word pack format. Must include name and words.');
        return;
      }

      const newPack: CustomWordPack = {
        id: packData.id || id('wordpack-'),
        name: packData.name,
        description: packData.description || '',
        isPreInstalled: false,
        words: {
          nouns: packData.words.nouns || [],
          verbs: packData.words.verbs || [],
          adjectives: packData.words.adjectives || [],
          adverbs: packData.words.adverbs || [],
        },
      };

      await db.customWordPacks.put(newPack);
      await loadCustomPacks();

      // Auto-select the newly uploaded pack
      onChange([...selectedPacks, newPack.id]);

      alert(`Word pack "${newPack.name}" uploaded successfully!`);
    } catch (error) {
      console.error('Failed to upload word pack:', error);
      alert('Failed to upload word pack. Please check the file format.');
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const allPacks = [...PRE_INSTALLED_WORD_PACKS, ...customPacks];

  return (
    <div style={{ marginBottom: 24 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 12,
        }}
      >
        <label
          style={{
            display: 'block',
            marginBottom: 4,
            fontWeight: 600,
            fontSize: 14,
            color: theme.colors.text,
          }}
        >
          Word Packs
        </label>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          style={{
            padding: '6px 12px',
            background: theme.primary,
            color: theme.buttonText,
            border: 'none',
            borderRadius: 6,
            cursor: 'pointer',
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          📤 Upload Custom Pack
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleUploadPack}
          style={{ display: 'none' }}
        />
      </div>

      <div
        style={{
          fontSize: 12,
          opacity: 0.7,
          marginBottom: 12,
          color: theme.textSecondary,
        }}
      >
        Select word packs to customize the vocabulary in your game
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: 12,
          maxHeight: 300,
          overflowY: 'auto',
          padding: 12,
          background: theme.cardBackground,
          borderRadius: 8,
          border: `1px solid ${theme.border}`,
        }}
      >
        {allPacks.map((pack) => (
          <label
            key={pack.id}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 8,
              padding: 12,
              background: selectedPacks.includes(pack.id)
                ? theme.primaryDark
                : theme.background,
              border: selectedPacks.includes(pack.id)
                ? `2px solid ${theme.primary}`
                : `1px solid ${theme.border}`,
              borderRadius: 6,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            <input
              type="checkbox"
              checked={selectedPacks.includes(pack.id)}
              onChange={() => handleTogglePack(pack.id)}
              style={{ marginTop: 2, cursor: 'pointer' }}
            />
            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontWeight: 600,
                  fontSize: 13,
                  marginBottom: 4,
                  color: theme.text,
                }}
              >
                {pack.name}
                {!pack.isPreInstalled && (
                  <span
                    style={{
                      marginLeft: 6,
                      fontSize: 10,
                      color: theme.accent,
                      fontWeight: 500,
                    }}
                  >
                    CUSTOM
                  </span>
                )}
              </div>
              <div
                style={{
                  fontSize: 11,
                  opacity: 0.7,
                  lineHeight: 1.4,
                  color: theme.textSecondary,
                }}
              >
                {pack.description}
              </div>
            </div>
          </label>
        ))}
      </div>
    </div>
  );
}
