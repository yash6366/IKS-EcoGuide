
'use client';

import React from 'react';

interface MarkdownRendererProps {
  content: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  if (!content) return null;

  const lines = content.split('\n');
  const elements: string[] = [];
  let currentParagraph = '';
  let inList = false;

  const flushParagraph = () => {
    if (currentParagraph) {
      elements.push(`<p class="text-foreground leading-relaxed mb-4">${currentParagraph.trim()}</p>`);
      currentParagraph = '';
    }
  };

  const closeList = () => {
    if (inList) {
      elements.push('</ul>');
      inList = false;
    }
  };

  lines.forEach(line => {
    const trimmedLine = line.trim();
    if (trimmedLine.startsWith('### ')) {
      flushParagraph();
      closeList();
      elements.push(`<h3 class="text-xl font-semibold mt-4 mb-2 text-primary">${trimmedLine.substring(4)}</h3>`);
    } else if (trimmedLine.startsWith('## ')) {
      flushParagraph();
      closeList();
      elements.push(`<h2 class="text-2xl font-semibold mt-6 mb-3 text-primary">${trimmedLine.substring(3)}</h2>`);
    } else if (trimmedLine.startsWith('- ') || trimmedLine.startsWith('* ')) {
      flushParagraph();
      if (!inList) {
        elements.push('<ul class="list-disc ml-5 mb-2">');
        inList = true;
      }
      elements.push(`<li class="text-foreground">${trimmedLine.substring(2)}</li>`);
    } else if (trimmedLine === '') {
      flushParagraph();
      closeList(); 
    } else { // Paragraph content
      // If it was a list and now it's text not starting with list marker, close list.
      if (inList && !(line.startsWith('- ') || line.startsWith('* '))) {
          closeList();
      }
      if (currentParagraph) {
        currentParagraph += '<br/>' + line; // Use original line for <br/> to preserve potential leading/trailing spaces if intended within line
      } else {
        currentParagraph = line;
      }
    }
  });

  flushParagraph();
  closeList();

  return <div dangerouslySetInnerHTML={{ __html: elements.join('') }} />;
};
