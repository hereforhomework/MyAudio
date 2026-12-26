import { Button, SearchField, ToggleButton } from '@heroui/react';
import ContinueCard from '../components/ContinueCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Picker from '../components/Picker.jsx';
import SelectionBar from '../components/SelectionBar.jsx';
import TrackList from '../components/TrackList.jsx';
import { SORT_OPTIONS, allTags, countLabel, findTracks } from '../lib/tracks.js';

export default function LibraryPage({ tracks, filter, setFilter, selected, setSelected }) {
  const tags = allTags(tracks);
  const tag = tags.includes(filter.tag) ? filter.tag : '';
  const shown = findTracks(tracks, { ...filter, tag });
  const change = (patch) => setFilter((f) => ({ ...f, ...patch }));

  return (
    <div className="page">
      <header className="page__header">
        <h1 className="page__title">Library</h1>
        <div className="page__actions">
          <p className="page__count">{countLabel(shown.length)}</p>
          {!selected && tracks.length > 0 && <Button variant="outline" size="sm" onPress={() => setSelected([])}>Select</Button>}
        </div>
      </header>
      {!selected && !filter.query && !tag && <ContinueCard tracks={tracks} />}
      <div className="library-toolbar">
        <SearchField aria-label="Search" className="library-toolbar__search" value={filter.query} onChange={(query) => change({ query })}>
          <SearchField.Group>
            <SearchField.SearchIcon />
            <SearchField.Input placeholder="Search" />
            <SearchField.ClearButton />
          </SearchField.Group>
        </SearchField>
        <Picker label="Sort by" className="library-toolbar__sort" value={filter.sort} onChange={(sort) => change({ sort })} options={SORT_OPTIONS} />
      </div>
      {tags.length > 0 && (
        <div className="tags" role="group" aria-label="Filter by tag">
          {tags.map((name) => (
            <ToggleButton key={name} size="sm" isSelected={name === tag} onChange={(on) => change({ tag: on ? name : '' })}>
              {name}
            </ToggleButton>
          ))}
        </div>
      )}
      {selected && <SelectionBar selected={selected} shown={shown} onChange={setSelected} />}
      {shown.length > 0
        ? <TrackList tracks={shown} selected={selected} onSelect={setSelected} />
        : <EmptyState>{tracks.length ? 'Nothing matches. Try another search or tag.' : 'No audio yet. Add some from the Upload page.'}</EmptyState>}
    </div>
  );
}
