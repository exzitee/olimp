export const languageNames = { python: 'Python 3', cpp: 'C++17' };
export const taskPath = (id, language) => `task/${id}${language === 'cpp' ? '/cpp' : ''}`;
export const editorPath = (language, lessonId) => `editor/${language}${lessonId ? `/${lessonId}` : ''}`;
export const codeLimit = 64000;
export const starterCodes = {
  python: '# Напиши решение здесь\n',
  cpp: '#include <iostream>\n\nint main() {\n    \n    return 0;\n}\n',
};
