# Theme Migration Checklist

This document tracks the progress of migrating all components to use the theming system.

## ✅ Completed Components

### Pages

- [x] LoginPage.tsx
- [x] SignupPage.tsx
- [x] ForgotPasswordPage.tsx
- [x] ResetPasswordPage.tsx
- [x] ProjectPickerPage.tsx
- [x] PlayPage.tsx
- [x] WritePage.tsx
- [x] NewProjectPage.tsx
- [x] ProfilePage.tsx
- [x] AdminPage.tsx

### Components

- [x] UserMenu.tsx
- [x] ProjectSettingsModal.tsx
- [x] SceneSettingsModal.tsx
- [x] Inbox.tsx
- [x] Editor.tsx
- [x] WordPackSelector.tsx

### Games

- [x] FallingWords.tsx

### Infrastructure

- [x] ThemeContext.tsx (created)
- [x] themes.ts (created)
- [x] styles.css (created)
- [x] themedStyles.ts (created)
- [x] main.tsx (ThemeProvider added)

## Components That Don't Need Theming

### Utility Components

- [ ] ProtectedRoute.tsx - No visual rendering, just route protection
- [ ] wordPacks.ts - Data file, not a component

### Example/Documentation

- [x] ExampleThemedComponent.tsx - Already themed (example code)
- [x] ThemePreview.tsx - Already themed (theme selector)

## Migration Summary

- **Total Pages**: 10/10 ✅
- **Total Components**: 6/6 ✅
- **Total Games**: 1/1 ✅
- **Infrastructure**: 5/5 ✅

## Theme Features Implemented

✅ Four themes available:

- Dark (original)
- Spring (light green)
- Winter (cool blues)
- Cats & Dogs (playful warm)

✅ User theme selection:

- Theme selector in UserMenu
- Persists to localStorage
- Instant theme switching

✅ CSS Variables:

- All theme colors available as CSS variables
- Automatically updated on theme change

✅ Helper utilities:

- createThemedStyles() for common patterns
- Documented examples in ExampleThemedComponent.tsx

✅ Documentation:

- THEMING.md with comprehensive guide
- Migration examples
- Best practices

## Testing Recommendations

1. **Visual Testing**: Test all pages/components with each theme
2. **Accessibility**: Verify contrast ratios in each theme
3. **Persistence**: Verify theme selection persists across sessions
4. **Edge Cases**: Test theme switching while modals are open
5. **Performance**: Verify no performance issues with theme switching

## Future Enhancements

- [ ] Add more themes (Ocean, Forest, Sunset, etc.)
- [ ] Theme preview thumbnails in selector
- [ ] Custom theme creator
- [ ] Per-project theme preferences
- [ ] Theme import/export
- [ ] Animated transitions between themes
- [ ] Dark mode auto-detection based on system preference
