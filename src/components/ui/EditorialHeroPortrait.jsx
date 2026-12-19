const referencePortrait = '/images/hero-reference.jpg';
const legacyHeroPortraits = new Set([
  '/uploads/defaults/portrait-studio.jpg',
  '/uploads/df427b98-12d9-423c-b858-5512e86f85d4-profile.jpg',
  '/images/vinay-portrait-editorial.png',
]);

export function EditorialHeroPortrait({ image, brand, useSavedImage, preview = false }) {
  const useReference = !image || (!useSavedImage && legacyHeroPortraits.has(image));
  return (
    <div className={useReference ? 'eh-portrait eh-portrait--reference' : 'eh-portrait'}>
      <img
        src={useReference ? referencePortrait : image}
        fetchPriority={preview ? 'auto' : 'high'}
        alt={useReference ? 'Editorial portrait in a grey suit' : brand || 'Practice portrait'}
      />
    </div>
  );
}
